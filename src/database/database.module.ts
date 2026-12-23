import { join } from 'node:path';
import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database.service.js';

const DEFAULT_PATH = join(import.meta.dirname, '../../data/app.db');

@Global()
@Module({
  providers: [
    {
      provide: DatabaseService,
      useFactory: () => new DatabaseService(process.env.DB_PATH ?? DEFAULT_PATH),
    },
  ],
  exports: [DatabaseService],
})
export class DatabaseModule {}
