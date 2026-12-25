export const unitTestConfig = {
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts', 'src/**/*.spec.tsx', 'app/**/*.spec.ts', 'app/**/*.spec.tsx'],
    clearMocks: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
  },
};

export const integrationTestConfig = {
  test: {
    ...unitTestConfig.test,
    include: ['test/integration/**/*.spec.ts'],
    hookTimeout: 120_000,
    testTimeout: 30_000,
  },
};

export const coverageThresholds = {
  lines: 80,
  statements: 80,
  functions: 80,
  branches: 75,
};
