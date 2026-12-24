import { BadRequestException, Injectable } from '@nestjs/common';
import { CatalogService } from '../catalog/catalog.service.js';
import { CostingService } from '../costing/costing.service.js';
import { DatabaseService } from '../database/database.service.js';
import type { CreateSale } from './sales.schemas.js';
import type { Sale, SaleLot } from './sales.types.js';

@Injectable()
export class SalesService {
  constructor(
    private readonly db: DatabaseService,
    private readonly catalog: CatalogService,
    private readonly costing: CostingService,
  ) {}

  addSale({ date, marketplace, productName, quantity, unitPrice, expenses }: CreateSale): number {
    const productId = this.catalog.findProduct(productName)?.id;
    if (!productId) {
      throw new BadRequestException(`Товар "${productName}" не найден, сначала добавьте его поступление.`);
    }
    if (!this.catalog.findMarketplace(marketplace)) {
      throw new BadRequestException('Такой площадки нет');
    }

    return this.db.transaction(() => {
      const saleId = this.db.run(
        `INSERT INTO sales (product_id, marketplace, sold_on, quantity, unit_price)
         VALUES (:productId, :marketplace, :date, :quantity, :unitPrice)`,
        { productId, marketplace, date, quantity, unitPrice },
      );
      for (const [type, amount] of Object.entries(expenses)) {
        this.db.run('INSERT INTO sale_expenses (sale_id, type, amount) VALUES (:saleId, :type, :amount)', {
          saleId,
          type,
          amount,
        });
      }
      this.costing.rebuild(productId);
      return saleId;
    });
  }

  /** Продажи за период с финансовым результатом и партиями, из которых они списаны. */
  listSales(from: string, to: string): Sale[] {
    const sales = this.db.all<Omit<Sale, 'lots'>>(
      `SELECT f.id, f.sold_on AS soldOn, f.product_id AS productId, p.name AS productName,
              f.marketplace, m.name AS marketplaceName, f.quantity, f.unit_price AS unitPrice,
              f.revenue, f.cost, f.commission, f.logistics, f.ads, f.expenses, f.profit
       FROM sale_financials f
       JOIN products p ON p.id = f.product_id
       JOIN marketplaces m ON m.code = f.marketplace
       WHERE f.sold_on BETWEEN :from AND :to
       ORDER BY f.sold_on DESC, f.id DESC`,
      { from, to },
    );
    const lots = this.db.all<SaleLot & { saleId: number }>(
      `SELECT a.sale_id AS saleId, r.id AS receiptId, r.received_on AS receivedOn,
              a.quantity, r.unit_cost AS unitCost
       FROM fifo_allocations a
       JOIN receipts r ON r.id = a.receipt_id
       JOIN sales s ON s.id = a.sale_id
       WHERE s.sold_on BETWEEN :from AND :to
       ORDER BY r.received_on, r.id`,
      { from, to },
    );
    const lotsBySale = Map.groupBy(lots, (lot) => lot.saleId);

    return sales.map((sale) => ({
      ...sale,
      lots: (lotsBySale.get(sale.id) ?? []).map(({ saleId: _, ...lot }) => lot),
    }));
  }
}
