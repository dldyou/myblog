import { defineConfig } from 'vitest/config';
import { integrationTestConfig } from '@myblog/config/vitest';

export default defineConfig({
  ...integrationTestConfig,
  test: {
    ...integrationTestConfig.test,
    include: ['apps/*/test/integration/**/*.spec.ts'],
  },
});
