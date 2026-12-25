import type { HealthResponse, ServiceName } from '@myblog/types';

export function createHealthResponse(service: ServiceName): HealthResponse {
  return { service, status: 'ok' };
}
