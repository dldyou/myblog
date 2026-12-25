import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const local = fileURLToPath(new URL('../.env.local', import.meta.url));
const args = [
  'compose',
  '--project-name',
  'myblog-dev',
  '--env-file',
  existsSync(local) ? '.env.local' : '.env.example',
  '-f',
  'docker/compose.dev.yml',
  ...process.argv.slice(2),
];
const result = spawnSync('docker', args, { cwd: root, stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
