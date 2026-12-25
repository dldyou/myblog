import { loadLocalEnvironment, parseServiceEnvironment } from '@myblog/utils/env';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

loadLocalEnvironment();
const config = parseServiceEnvironment('web');
const command = process.argv[2];
if (command !== 'dev' && command !== 'start') throw new Error('Expected dev or start');

const require = createRequire(import.meta.url);
const next = require.resolve('next/dist/bin/next');
const result = spawnSync(process.execPath, [next, command, '--hostname', config.host, '--port', String(config.port)], {
  stdio: 'inherit',
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
