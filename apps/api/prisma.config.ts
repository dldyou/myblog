import { loadLocalEnvironment, parseApiEnvironment } from '@myblog/utils/env';
import { defineConfig } from 'prisma/config';

loadLocalEnvironment();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: { url: parseApiEnvironment().databaseUrl },
});
