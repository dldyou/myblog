import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller.js';
import { StatusController } from './docker/status.controller.js';

@Module({
  controllers: [HealthController, StatusController],
})
export class AppModule {}
