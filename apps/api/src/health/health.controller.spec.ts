import { describe, expect, it } from 'vitest';
import { apiHealthResponse } from '../../test/fixtures/health.js';
import { HealthController } from './health.controller.js';

describe('API HealthController', () => {
  it('returns the API-specific response', () => {
    expect(new HealthController().check()).toEqual(apiHealthResponse);
  });
});
