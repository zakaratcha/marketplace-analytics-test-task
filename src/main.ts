import 'reflect-metadata';
import { join } from 'node:path';
import { BadRequestException, StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';

const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: ['error', 'warn'] });
app.setGlobalPrefix('api');
app.useGlobalPipes(
  new StandardSchemaValidationPipe({
    // Тексты в схемах написаны для человека, имена полей API в них не нужны.
    exceptionFactory: (issues) => new BadRequestException([...new Set(issues.map(({ message }) => message))]),
  }),
);
app.useStaticAssets(join(import.meta.dirname, '../dist-web'));
app.enableShutdownHooks();
await app.listen(port, host);
console.log(`Аналитика открыта: http://localhost:${port}`);
