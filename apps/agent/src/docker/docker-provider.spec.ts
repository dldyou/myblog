import { describe, expect, it, vi } from 'vitest';
import { createDockerProvider, createMockSnapshot, DockerStatusProvider, integrationLabel } from './docker-provider.js';

function fakeDocker(labels: Record<string, string> = { [integrationLabel]: 'true' }) {
  const container = {
    inspect: vi.fn().mockResolvedValue({ Config: { Labels: labels } }),
    start: vi.fn().mockResolvedValue(undefined),
    stop: vi.fn().mockResolvedValue(undefined),
    restart: vi.fn().mockResolvedValue(undefined),
  };
  const docker = {
    getContainer: vi.fn().mockReturnValue(container),
    listContainers: vi.fn().mockResolvedValue([{ Id: 'fixture', Names: ['/fixture'], State: 'running' }]),
  };
  return { provider: new DockerStatusProvider(docker), docker, container };
}

describe('local Agent Docker provider', () => {
  it('returns a deterministic mock snapshot without Docker', () => {
    expect(createMockSnapshot()).toMatchObject({ mode: 'mock', containers: [{ state: 'running' }] });
  });

  it('scopes the Docker list and includes Linux metrics', async () => {
    const { provider, docker } = fakeDocker();
    const snapshot = await provider.snapshot();
    expect(docker.listContainers).toHaveBeenCalledWith({ all: true, filters: { label: [`${integrationLabel}=true`] } });
    expect(snapshot.containers).toEqual([{ id: 'fixture', name: 'fixture', state: 'running' }]);
    expect(snapshot.metrics.totalMemoryBytes).toBeGreaterThan(0);
  });

  it.each(['start', 'stop', 'restart'] as const)('allows %s only for an integration fixture', async (action) => {
    const { provider, container } = fakeDocker();
    await provider.control('fixture', action);
    expect(container[action]).toHaveBeenCalledOnce();
  });

  it('rejects unlabeled containers before issuing any mutation', async () => {
    const { provider, container } = fakeDocker({});
    await expect(provider.control('unrelated', 'restart')).rejects.toThrow('outside the local integration scope');
    expect(container.restart).not.toHaveBeenCalled();
  });

  it('creates a provider for a local socket without contacting the daemon', () => {
    expect(createDockerProvider('/tmp/docker.sock')).toBeInstanceOf(DockerStatusProvider);
  });
});
