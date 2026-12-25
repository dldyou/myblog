import type { HealthResponse } from '@myblog/types';
import { createHealthResponse } from '@myblog/utils';
import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { checkStorageReadiness } from './storage-readiness.js';

@Controller('health')
export class HealthController {
  @Get()
  check(): HealthResponse {
    return createHealthResponse('api');
  }

  @Get('ready')
  async readiness(): Promise<HealthResponse> {
    try {
      await checkStorageReadiness();
      return createHealthResponse('api');
    } catch {
      throw new ServiceUnavailableException('Storage unavailable');
    }
  }
}
