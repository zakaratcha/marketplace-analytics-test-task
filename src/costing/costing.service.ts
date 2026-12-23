import { ConflictException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import { allocateFifo, type Movement, StockShortageError } from './fifo.js';

@Injectable()
export class CostingService {
  constructor(private readonly db: DatabaseService) {}

  /**
   * Пересчитывает FIFO по всей истории товара. Полный пересчёт нужен из-за
   * записей задним числом: новая партия меняет себестоимость более поздних продаж.
   * Вызывать внутри транзакции, которая добавила операцию.
   */
  rebuild(productId: number): void {
    const receipts = this.db.all<Movement>(
      'SELECT id, received_on AS date, quantity FROM receipts WHERE product_id = :productId',
      { productId },
    );
    const sales = this.db.all<Movement>(
      'SELECT id, sold_on AS date, quantity FROM sales WHERE product_id = :productId',
      { productId },
    );
    const allocations = this.allocate(receipts, sales);

    this.db.run('DELETE FROM fifo_allocations WHERE sale_id IN (SELECT id FROM sales WHERE product_id = :productId)', {
      productId,
    });
    for (const { saleId, receiptId, quantity } of allocations) {
      this.db.run(
        'INSERT INTO fifo_allocations (sale_id, receipt_id, quantity) VALUES (:saleId, :receiptId, :quantity)',
        { saleId, receiptId, quantity },
      );
    }
  }

  private allocate(receipts: Movement[], sales: Movement[]) {
    try {
      return allocateFifo(receipts, sales);
    } catch (error) {
      if (!(error instanceof StockShortageError)) {
        throw error;
      }
      const { sale, available } = error;
      const date = sale.date.split('-').reverse().join('.');
      throw new ConflictException(
        `Не хватает товара: для продажи от ${date} нужно ${sale.quantity} шт., доступно ${available} шт. Запись не сохранена.`,
      );
    }
  }
}
