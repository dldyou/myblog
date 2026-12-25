import type { AgentSnapshot } from '@myblog/types';
import Docker from 'dockerode';
import { cpus, freemem, totalmem, uptime } from 'node:os';

export const integrationLabel = 'com.myblog.integration';
type ContainerAction = 'start' | 'stop' | 'restart';
type DockerApi = Pick<Docker, 'listContainers' | 'getContainer'>;

export function createMockSnapshot(): AgentSnapshot {
  return {
    mode: 'mock',
    metrics: { cpuCount: 2, totalMemoryBytes: 1024, freeMemoryBytes: 512, uptimeSeconds: 60 },
    containers: [{ id: 'mock-container', name: 'mock-container', state: 'running' }],
  };
}

export class DockerStatusProvider {
  constructor(private readonly docker: DockerApi) {}

  async snapshot(): Promise<AgentSnapshot> {
    const containers = await this.docker.listContainers({
      all: true,
      filters: { label: [`${integrationLabel}=true`] },
    });
    return {
      mode: 'docker',
      metrics: {
        cpuCount: cpus().length,
        totalMemoryBytes: totalmem(),
        freeMemoryBytes: freemem(),
        uptimeSeconds: uptime(),
      },
      containers: containers.map((container) => ({
        id: container.Id,
        name: container.Names[0]?.replace(/^\//, '') ?? container.Id,
        state: container.State,
      })),
    };
  }

  async control(id: string, action: ContainerAction): Promise<void> {
    const container = this.docker.getContainer(id);
    const info = await container.inspect();
    if (info.Config.Labels?.[integrationLabel] !== 'true')
      throw new Error('Container is outside the local integration scope');

    switch (action) {
      case 'start':
        await container.start();
        break;
      case 'stop':
        await container.stop();
        break;
      case 'restart':
        await container.restart();
        break;
      default:
        throw new Error('Unsupported container action');
    }
  }
}

export function createDockerProvider(socketPath: string): DockerStatusProvider {
  return new DockerStatusProvider(new Docker({ socketPath }));
}
