import { defineConfig } from 'eslint/config';
import { baseConfig, nextConfig, prettierConfig } from '@myblog/config/eslint';
import { fileURLToPath } from 'node:url';

export default defineConfig([
  ...baseConfig,
  {
    basePath: 'apps/web',
    extends: nextConfig,
    settings: {
      next: { rootDir: fileURLToPath(new URL('./apps/web/', import.meta.url)) },
    },
  },
  prettierConfig,
]);
