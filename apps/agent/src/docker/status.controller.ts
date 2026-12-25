import type { AgentSnapshot } from '@myblog/types';
import { parseAgentEnvironment } from '@myblog/utils/env';
import { Controller, Get } from '@nestjs/common';
import { createDockerProvider, createMockSnapshot } from './docker-provider.js';

@Controller('status')
export class StatusController {
  @Get()
  async snapshot(): Promise<AgentSnapshot> {
    const config = parseAgentEnvironment();
    if (config.mode === 'mock') return createMockSnapshot();
    return createDockerProvider(config.socketPath).snapshot();
  }
}
