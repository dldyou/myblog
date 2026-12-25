import { existsSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  assertLocalDatabase,
  loadLocalEnvironment,
  parseAgentEnvironment,
  parseApiEnvironment,
  parseServiceEnvironment,
} from './env.js';

vi.mock('node:fs', () => ({ existsSync: vi.fn() }));

describe('local environment file loading', () => {
  it('loads an existing local file outside tests', () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('APP_ENV', undefined);
    vi.mocked(existsSync).mockReturnValue(true);
    const load = vi.spyOn(process, 'loadEnvFile').mockImplementation(() => {});
    loadLocalEnvironment();
    expect(load).toHaveBeenCalledOnce();
  });

  it('skips local files in test and deployed environments', () => {
    const load = vi.spyOn(process, 'loadEnvFile').mockImplementation(() => {});
    loadLocalEnvironment();
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('APP_ENV', 'production');
    loadLocalEnvironment();
    expect(load).not.toHaveBeenCalled();
  });

  it('continues when the local file is absent', () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('APP_ENV', 'local');
    vi.mocked(existsSync).mockReturnValue(false);
    const load = vi.spyOn(process, 'loadEnvFile').mockImplementation(() => {});
    loadLocalEnvironment();
    expect(load).not.toHaveBeenCalled();
  });
});

describe('service environment', () => {
  it.each(['web', 'api', 'agent'] as const)('provides the %s local defaults', (service) => {
    expect(parseServiceEnvironment(service, {})).toMatchObject({ environment: 'local', host: '127.0.0.1' });
  });

  it('supports explicit service ports and generic process overrides', () => {
    expect(parseServiceEnvironment('web', { WEB_PORT: '3100', WEB_HOST: 'localhost' })).toMatchObject({
      host: 'localhost',
      port: 3100,
    });
    expect(parseServiceEnvironment('api', { API_PORT: '3100', PORT: '3200', HOST: '0.0.0.0' })).toMatchObject({
      host: '0.0.0.0',
      port: 3200,
    });
  });

  it.each(['0', '65536', 'abc'])('rejects invalid ports %s', (value) => {
    expect(() => parseServiceEnvironment('agent', { AGENT_PORT: value })).toThrow();
  });
});

describe('API and Agent environment isolation', () => {
  it('derives local connection URLs from the Docker development settings', () => {
    const result = parseApiEnvironment({ POSTGRES_PORT: '5544', REDIS_PORT: '6380', POSTGRES_PASSWORD: 'local@only' });
    expect(new URL(result.databaseUrl).port).toBe('5544');
    expect(decodeURIComponent(new URL(result.databaseUrl).password)).toBe('local@only');
    expect(result.redisUrl).toBe('redis://127.0.0.1:6380');
  });

  it('requires explicit database and cache URLs outside local development', () => {
    expect(() => parseApiEnvironment({ APP_ENV: 'production' })).toThrow();
    expect(
      parseApiEnvironment({
        APP_ENV: 'test',
        DATABASE_URL: 'postgresql://db/example',
        REDIS_URL: 'redis://cache:6379',
      }),
    ).toMatchObject({ environment: 'test' });
  });

  it('permits reset and seed only for the local development database', () => {
    expect(assertLocalDatabase({})).toContain('/myblog_local');
    expect(() => assertLocalDatabase({ DATABASE_URL: 'postgresql://remote/myblog_local' })).toThrow();
    expect(() => assertLocalDatabase({ POSTGRES_DB: 'other' })).toThrow();
    expect(() => assertLocalDatabase({ DATABASE_URL: 'postgresql://localhost/myblog_local?host=remote' })).toThrow();
    expect(() =>
      assertLocalDatabase({
        APP_ENV: 'test',
        DATABASE_URL: 'postgresql://localhost/myblog_local',
        REDIS_URL: 'redis://localhost:6379',
      }),
    ).toThrow();
  });

  it('uses mock Agent mode and limits Docker control to the local environment', () => {
    expect(parseAgentEnvironment({}).mode).toBe('mock');
    expect(parseAgentEnvironment({ AGENT_MODE: 'docker', DOCKER_SOCKET_PATH: '/tmp/docker.sock' }).socketPath).toBe(
      '/tmp/docker.sock',
    );
    expect(() => parseAgentEnvironment({ APP_ENV: 'production', AGENT_MODE: 'docker' })).toThrow();
  });
});
