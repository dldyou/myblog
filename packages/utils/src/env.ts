import type { ServiceName } from '@myblog/types';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';

const port = z.coerce.number().int().min(1).max(65535);
const environment = z.enum(['local', 'test', 'production']).default('local');
const serviceSchema = z.object({
  environment,
  host: z.string().min(1).default('127.0.0.1'),
  port,
});

const servicePorts: Record<ServiceName, number> = { web: 3000, api: 3001, agent: 3002 };
type Environment = Record<string, string | undefined>;

export function loadLocalEnvironment(): void {
  if (process.env.NODE_ENV === 'test' || (process.env.APP_ENV && process.env.APP_ENV !== 'local')) return;
  const candidates = [resolve(process.cwd(), '.env.local'), resolve(process.cwd(), '../../.env.local')];
  const file = candidates.find((candidate) => existsSync(candidate));
  if (file) process.loadEnvFile(file);
}

export function parseServiceEnvironment(service: ServiceName, env: Environment = process.env) {
  const prefix = service.toUpperCase();
  return serviceSchema.parse({
    environment: env.APP_ENV,
    host: env.HOST ?? env[`${prefix}_HOST`],
    port: env.PORT ?? env[`${prefix}_PORT`] ?? servicePorts[service],
  });
}

const postgresUrl = z.url({ protocol: /^postgres(ql)?$/ });
const redisUrl = z.url({ protocol: /^rediss?$/ });

function localDatabaseUrl(env: Environment): string {
  const url = new URL('postgresql://127.0.0.1');
  url.hostname = env.POSTGRES_HOST ?? '127.0.0.1';
  url.port = String(port.parse(env.POSTGRES_PORT ?? 5432));
  url.username = env.POSTGRES_USER ?? 'myblog';
  url.password = env.POSTGRES_PASSWORD ?? 'local-development-only';
  url.pathname = `/${env.POSTGRES_DB ?? 'myblog_local'}`;
  return url.href;
}

export function parseApiEnvironment(env: Environment = process.env) {
  const service = parseServiceEnvironment('api', env);
  const local = service.environment === 'local';
  const databaseUrl = postgresUrl.parse(env.DATABASE_URL ?? (local ? localDatabaseUrl(env) : undefined));
  const cacheUrl = redisUrl.parse(
    env.REDIS_URL ??
      (local ? `redis://${env.REDIS_HOST ?? '127.0.0.1'}:${port.parse(env.REDIS_PORT ?? 6379)}` : undefined),
  );
  return { ...service, databaseUrl, redisUrl: cacheUrl };
}

export function parseAgentEnvironment(env: Environment = process.env) {
  const service = parseServiceEnvironment('agent', env);
  const mode = z.enum(['mock', 'docker']).default('mock').parse(env.AGENT_MODE);
  if (mode === 'docker' && service.environment !== 'local') {
    throw new Error('Docker integration mode is limited to the local development environment');
  }
  return { ...service, mode, socketPath: env.DOCKER_SOCKET_PATH ?? '/var/run/docker.sock' };
}

export function assertLocalDatabase(env: Environment = process.env): string {
  const config = parseApiEnvironment(env);
  const url = new URL(config.databaseUrl);
  const localHosts = ['localhost', '127.0.0.1', '[::1]'];
  if (
    config.environment !== 'local' ||
    !localHosts.includes(url.hostname) ||
    url.pathname !== '/myblog_local' ||
    url.search ||
    url.hash
  ) {
    throw new Error('Database reset/seed requires the local myblog_local database on a loopback address');
  }
  return config.databaseUrl;
}
