import assert from 'node:assert/strict';
import { createDockerProvider } from './dist/docker/docker-provider.js';

const provider = createDockerProvider('/var/run/docker.sock');
const before = await provider.snapshot();
const target = before.containers.find((container) => container.name.endsWith('integration-target-1'));
assert.ok(target, 'Expected a labeled integration fixture');
assert.ok(before.metrics.totalMemoryBytes > 0);

await provider.control(target.id, 'stop');
assert.equal((await provider.snapshot()).containers.find((container) => container.id === target.id)?.state, 'exited');
await provider.control(target.id, 'start');
await provider.control(target.id, 'restart');
assert.equal((await provider.snapshot()).containers.find((container) => container.id === target.id)?.state, 'running');
console.log('Docker integration: Linux metrics, list, stop, start, and restart verified');
