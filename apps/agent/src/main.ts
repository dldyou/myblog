import 'reflect-metadata';
import { loadLocalEnvironment, parseAgentEnvironment } from '@myblog/utils/env';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap(): Promise<void> {
  loadLocalEnvironment();
  const config = parseAgentEnvironment();
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  await app.listen(config.port, config.host);
}

void bootstrap();
