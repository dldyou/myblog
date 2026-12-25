export type ServiceName = 'web' | 'api' | 'agent';

export interface HealthResponse {
  service: ServiceName;
  status: 'ok';
}

export interface AgentSnapshot {
  mode: 'mock' | 'docker';
  metrics: {
    cpuCount: number;
    totalMemoryBytes: number;
    freeMemoryBytes: number;
    uptimeSeconds: number;
  };
  containers: { id: string; name: string; state: string }[];
}
