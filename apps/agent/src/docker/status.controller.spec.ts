import { describe, expect, it, vi } from 'vitest';
import { createDockerProvider, createMockSnapshot } from './docker-provider.js';
import { StatusController } from './status.controller.js';

vi.mock('./docker-provider.js', () => ({ createDockerProvider: vi.fn(), createMockSnapshot: vi.fn() }));

describe('Agent status endpoint', () => {
  it('uses the mock provider by default', async () => {
    vi.stubEnv('AGENT_MODE', undefined);
    await new StatusController().snapshot();
    expect(createMockSnapshot).toHaveBeenCalledOnce();
  });

  it('selects the Docker provider only in local integration mode', async () => {
    vi.stubEnv('APP_ENV', 'local');
    vi.stubEnv('AGENT_MODE', 'docker');
    vi.stubEnv('DOCKER_SOCKET_PATH', '/tmp/docker.sock');
    const snapshot = vi.fn();
    vi.mocked(createDockerProvider).mockReturnValue({ snapshot } as unknown as ReturnType<typeof createDockerProvider>);
    await new StatusController().snapshot();
    expect(createDockerProvider).toHaveBeenCalledWith('/tmp/docker.sock');
    expect(snapshot).toHaveBeenCalledOnce();
  });
});
