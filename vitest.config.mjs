import { defineConfig } from 'vitest/config';
import { coverageThresholds, unitTestConfig } from '@myblog/config/vitest';

export default defineConfig({
  ...unitTestConfig,
  test: {
    ...unitTestConfig.test,
    include: ['apps/*/src/**/*.spec.ts', 'apps/web/app/**/*.spec.tsx', 'packages/*/src/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html'],
      include: ['apps/*/src/**/*.ts', 'apps/web/app/**/*.{ts,tsx}', 'packages/*/src/**/*.ts'],
      exclude: ['**/*.spec.ts', '**/*.spec.tsx', '**/*.d.ts', 'apps/api/src/generated/**'],
      thresholds: coverageThresholds,
    },
  },
});
