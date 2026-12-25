import type { HealthResponse } from '@myblog/types';
import { createHealthResponse } from '@myblog/utils';
import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check(): HealthResponse {
    return createHealthResponse('agent');
  }
}
