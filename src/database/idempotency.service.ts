import { ConflictException, Injectable } from '@nestjs/common';
import { DatabaseService } from './database.service.js';

@Injectable()
export class IdempotencyService {
  constructor(private readonly db: DatabaseService) {}

  /**
   * Сохраняет операцию один раз, сколько бы раз ни пришёл запрос с этим ключом.
   * Нужен, когда ответ потерялся по дороге и форму отправили повторно.
   */
  once(key: string | undefined, operation: object, save: () => number): number {
    if (!key) {
      return save();
    }
    const payload = JSON.stringify(operation);

    return this.db.transaction(() => {
      const saved = this.db.get<{ payload: string; operationId: number }>(
        'SELECT payload, operation_id AS operationId FROM operation_requests WHERE key = :key',
        { key },
      );
      if (saved && saved.payload !== payload) {
        throw new ConflictException(
          'Операция уже сохранена с прежними значениями. Закройте окно, обновите страницу и проверьте список операций.',
        );
      }
      if (saved) {
        return saved.operationId;
      }
      const operationId = save();
      this.db.run('INSERT INTO operation_requests (key, payload, operation_id) VALUES (:key, :payload, :operationId)', {
        key,
        payload,
        operationId,
      });
      return operationId;
    });
  }
}
