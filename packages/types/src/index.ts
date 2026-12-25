export type ServiceName = 'web' | 'api' | 'agent';

export interface HealthResponse {
  service: ServiceName;
  status: 'ok';
}
