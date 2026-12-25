import { beforeEach, describe, expect, it, vi } from 'vitest';
import { checkStorageReadiness } from './storage-readiness.js';

const { queryRaw, disconnect, cache, adapter } = vi.hoisted(() => ({
  queryRaw: vi.fn(),
  disconnect: vi.fn(),
  cache: { on: vi.fn(), connect: vi.fn(), ping: vi.fn(), close: vi.fn(), isOpen: true },
  adapter: vi.fn(function () {}),
}));

vi.mock('@prisma/adapter-pg', () => ({ PrismaPg: adapter }));
vi.mock('../generated/prisma/client.js', () => ({
  PrismaClient: vi.fn(function () {
    return { $queryRaw: queryRaw, $disconnect: disconnect };
  }),
}));
vi.mock('redis', () => ({ createClient: vi.fn(() => cache) }));

describe('storage readiness probe', () => {
  beforeEach(() => {
    queryRaw.mockResolvedValue([{ value: 1 }]);
    cache.connect.mockResolvedValue(undefined);
    cache.ping.mockResolvedValue('PONG');
    cache.isOpen = true;
  });

  it('queries PostgreSQL and Redis and disconnects both', async () => {
    await checkStorageReadiness();
    expect(queryRaw).toHaveBeenCalledOnce();
    expect(cache.ping).toHaveBeenCalledOnce();
    expect(cache.close).toHaveBeenCalledOnce();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('disconnects PostgreSQL after an unavailable database', async () => {
    queryRaw.mockRejectedValue(new Error('unavailable'));
    cache.isOpen = false;
    await expect(checkStorageReadiness()).rejects.toThrow('unavailable');
    expect(cache.connect).not.toHaveBeenCalled();
    expect(cache.close).not.toHaveBeenCalled();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
