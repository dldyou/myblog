import { describe, expect, it } from 'vitest';
import { agentHealthResponse } from '../../test/fixtures/health.js';
import { HealthController } from './health.controller.js';

describe('Agent HealthController', () => {
  it('returns the Agent-specific response', () => {
    expect(new HealthController().check()).toEqual(agentHealthResponse);
  });
});
