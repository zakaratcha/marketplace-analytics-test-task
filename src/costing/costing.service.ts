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
    this.checkTotals();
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

  /**
   * Каждая операция в пределах лимитов, но их сумма может превысить точность чисел JavaScript,
   * и тогда отчёт не откроется. Любой его показатель не больше этой общей суммы.
   */
  private checkTotals(): void {
    const totals = this.db.get<{ amount: number }>(
      `SELECT (SELECT TOTAL(quantity * unit_price) FROM sales)
            + (SELECT TOTAL(quantity * unit_cost) FROM receipts)
            + (SELECT TOTAL(amount) FROM sale_expenses) AS amount`,
    );
    if (totals && totals.amount > Number.MAX_SAFE_INTEGER) {
      throw new ConflictException('Общая сумма операций слишком большая для отчёта. Запись не сохранена.');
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
