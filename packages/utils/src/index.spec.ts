import type { ServiceName } from '@myblog/types';
import { describe, expect, it } from 'vitest';
import { createHealthResponse } from './index.js';

describe('createHealthResponse', () => {
  it.each<ServiceName>(['web', 'api', 'agent'])('returns the health contract for %s', (service) => {
    expect(createHealthResponse(service)).toEqual({ service, status: 'ok' });
  });

  it('creates an independent response for each call', () => {
    const first = createHealthResponse('api');
    const second = createHealthResponse('api');
    expect(first).toEqual(second);
    expect(first).not.toBe(second);
  });
});
