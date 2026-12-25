import { assertLocalDatabase, loadLocalEnvironment } from '@myblog/utils/env';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

loadLocalEnvironment();
assertLocalDatabase();

const actions = {
  migrate: ['migrate', 'deploy'],
  seed: ['db', 'seed'],
  reset: ['migrate', 'reset', '--force'],
} as const;

const action = process.argv[2];
if (action !== 'migrate' && action !== 'seed' && action !== 'reset') {
  throw new Error('Expected migrate, seed, or reset');
}

const prisma = fileURLToPath(new URL('../node_modules/prisma/build/index.js', import.meta.url));
const result = spawnSync(process.execPath, [prisma, ...actions[action]], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
