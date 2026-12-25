import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { agentHealthResponse } from '../fixtures/health.js';
import { createTestApp } from '../helpers/create-test-app.js';

describe('Agent HTTP Health Check', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('exposes GET /health with a successful Agent response', async () => {
    const response = await request(app.getHttpServer()).get('/health').expect(200);
    expect(response.body).toEqual(agentHealthResponse);
  });

  it('returns 404 for unknown routes', async () => {
    await request(app.getHttpServer()).get('/missing').expect(404);
  });

  it('provides a mock server snapshot in regular local development', async () => {
    const response = await request(app.getHttpServer()).get('/status').expect(200);
    expect(response.body).toMatchObject({ mode: 'mock', containers: [{ state: 'running' }] });
  });
});
