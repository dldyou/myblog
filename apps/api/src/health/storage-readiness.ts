import { parseApiEnvironment } from '@myblog/utils/env';
import { PrismaPg } from '@prisma/adapter-pg';
import { createClient } from 'redis';
import { PrismaClient } from '../generated/prisma/client.js';

export async function checkStorageReadiness(): Promise<void> {
  const config = parseApiEnvironment();
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: config.databaseUrl, connectionTimeoutMillis: 2000 }),
  });
  const cache = createClient({ url: config.redisUrl, socket: { connectTimeout: 2000, reconnectStrategy: false } });
  cache.on('error', () => {});

  try {
    await prisma.$queryRaw`SELECT 1`;
    await cache.connect();
    await cache.ping();
  } finally {
    try {
      if (cache.isOpen) await cache.close();
    } finally {
      await prisma.$disconnect();
    }
  }
}
