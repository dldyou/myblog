import { describe, expect, it, vi } from 'vitest';
import { apiHealthResponse } from '../../test/fixtures/health.js';
import { HealthController } from './health.controller.js';
import { checkStorageReadiness } from './storage-readiness.js';

vi.mock('./storage-readiness.js', () => ({ checkStorageReadiness: vi.fn() }));

describe('API HealthController', () => {
  it('returns the API-specific response', () => {
    expect(new HealthController().check()).toEqual(apiHealthResponse);
  });

  it('reports ready when both storage services are available', async () => {
    vi.mocked(checkStorageReadiness).mockResolvedValue(undefined);
    await expect(new HealthController().readiness()).resolves.toEqual(apiHealthResponse);
  });

  it('reports storage unavailability without exposing connection details', async () => {
    vi.mocked(checkStorageReadiness).mockRejectedValue(new Error('private connection details'));
    await expect(new HealthController().readiness()).rejects.toThrow('Storage unavailable');
  });
});
