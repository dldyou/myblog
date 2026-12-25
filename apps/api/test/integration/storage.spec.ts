import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { RedisContainer, type StartedRedisContainer } from '@testcontainers/redis';
import { Client } from 'pg';
import { createClient } from 'redis';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { postgresImage, redisImage, seedCacheKey, seedRecord } from '../fixtures/storage.js';

describe('isolated PostgreSQL and Redis integration environment', () => {
  let postgres: StartedPostgreSqlContainer | undefined;
  let redis: StartedRedisContainer | undefined;
  let database: Client;
  let cache: ReturnType<typeof createClient>;

  beforeAll(async () => {
    postgres = await new PostgreSqlContainer(postgresImage).start();
    database = new Client({ connectionString: postgres.getConnectionUri() });
    await database.connect();
    await database.query('CREATE TABLE test_records (id INTEGER PRIMARY KEY, value TEXT NOT NULL)');

    redis = await new RedisContainer(redisImage).start();
    cache = createClient({ url: redis.getConnectionUrl() });
    await cache.connect();
  });

  beforeEach(async () => {
    await database.query('TRUNCATE TABLE test_records');
    await database.query('INSERT INTO test_records (id, value) VALUES ($1, $2)', [seedRecord.id, seedRecord.value]);
    await cache.flushDb();
    await cache.set(seedCacheKey, seedRecord.value);
  });

  afterAll(async () => {
    try {
      await database?.end();
    } finally {
      try {
        if (cache?.isOpen) await cache.close();
      } finally {
        await Promise.all([postgres?.stop(), redis?.stop()]);
      }
    }
  });

  it('can write and read data through actual database and cache connections', async () => {
    await database.query('INSERT INTO test_records (id, value) VALUES ($1, $2)', [2, 'updated']);
    const result = await database.query('SELECT value FROM test_records WHERE id = $1', [2]);
    expect(result.rows).toEqual([{ value: 'updated' }]);

    await cache.set('test:temporary', 'updated');
    expect(await cache.get('test:temporary')).toBe('updated');
  });

  it('starts each test from the seeded database and cache state', async () => {
    const result = await database.query('SELECT id, value FROM test_records ORDER BY id');
    expect(result.rows).toEqual([seedRecord]);
    expect(await cache.get(seedCacheKey)).toBe(seedRecord.value);
    expect(await cache.get('test:temporary')).toBeNull();
  });
});
