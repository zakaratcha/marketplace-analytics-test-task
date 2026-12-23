import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { OnApplicationShutdown } from '@nestjs/common';

type Params = Record<string, SQLInputValue>;

const SQL_DIR = join(import.meta.dirname, '../../sql');

/** Читает запрос из папки sql, чтобы отчёты лежали отдельно от кода. */
export function loadSql(fileName: string): string {
  return readFileSync(join(SQL_DIR, fileName), 'utf8');
}

export class DatabaseService implements OnApplicationShutdown {
  private readonly db: DatabaseSync;

  constructor(path: string) {
    if (path !== ':memory:') {
      mkdirSync(dirname(path), { recursive: true });
    }
    this.db = new DatabaseSync(path);
    this.db.exec(loadSql('schema.sql'));
  }

  all<T>(sql: string, params: Params = {}): T[] {
    return this.db.prepare(sql).all(params) as T[];
  }

  get<T>(sql: string, params: Params = {}): T | undefined {
    return this.db.prepare(sql).get(params) as T | undefined;
  }

  /** Выполняет запись и возвращает id добавленной строки. */
  run(sql: string, params: Params = {}): number {
    return Number(this.db.prepare(sql).run(params).lastInsertRowid);
  }

  /** Вложенный вызов присоединяется к уже открытой транзакции. */
  transaction<T>(work: () => T): T {
    if (this.db.isTransaction) {
      return work();
    }
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  onApplicationShutdown(): void {
    this.db.close();
  }
}
