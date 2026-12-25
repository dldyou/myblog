import { beforeEach, describe, expect, it, vi } from 'vitest';

const { create, listen, enableShutdownHooks } = vi.hoisted(() => ({
  create: vi.fn(),
  listen: vi.fn(),
  enableShutdownHooks: vi.fn(),
}));

vi.mock('@nestjs/core', () => ({ NestFactory: { create } }));

describe('Agent bootstrap', () => {
  beforeEach(() => {
    vi.resetModules();
    create.mockResolvedValue({ listen, enableShutdownHooks });
    listen.mockResolvedValue(undefined);
    vi.stubEnv('PORT', undefined);
    vi.stubEnv('HOST', undefined);
  });

  it('enables shutdown hooks and listens on the default local address', async () => {
    await import('./main.js');
    await vi.waitFor(() => expect(listen).toHaveBeenCalledWith(3002, '127.0.0.1'));
    expect(enableShutdownHooks).toHaveBeenCalledOnce();
    expect(create).toHaveBeenCalledOnce();
  });

  it('accepts explicit environment host and port settings', async () => {
    vi.stubEnv('PORT', '3102');
    vi.stubEnv('HOST', '0.0.0.0');
    await import('./main.js');
    await vi.waitFor(() => expect(listen).toHaveBeenCalledWith(3102, '0.0.0.0'));
  });
});
