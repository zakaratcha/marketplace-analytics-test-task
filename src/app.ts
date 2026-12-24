import 'reflect-metadata';
import { join } from 'node:path';
import { BadRequestException, StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';

export async function createApp(): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: ['error', 'warn'] });
  app.setGlobalPrefix('api');
  // Входа нет, поэтому без этой проверки любой открытый в браузере сайт мог бы сбросить локальную базу.
  app.enableCsrfProtection();
  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      // Тексты в схемах написаны для человека, имена полей API в них не нужны.
      exceptionFactory: (issues) => new BadRequestException([...new Set(issues.map(({ message }) => message))]),
    }),
  );
  app.useStaticAssets(join(import.meta.dirname, '../dist-web'));
  app.enableShutdownHooks();
  return app;
}
