import { Injectable } from '@nestjs/common';
import { CatalogService } from '../catalog/catalog.service.js';
import { CostingService } from '../costing/costing.service.js';
import { DatabaseService, loadSql } from '../database/database.service.js';
import type { CreateReceipt } from './inventory.schemas.js';
import type { Receipt, StockLot } from './inventory.types.js';

const STOCK_REPORT = loadSql('stock-report.sql');

@Injectable()
export class InventoryService {
  constructor(
    private readonly db: DatabaseService,
    private readonly catalog: CatalogService,
    private readonly costing: CostingService,
  ) {}

  addReceipt({ date, productName, quantity, unitCost }: CreateReceipt): number {
    return this.db.transaction(() => {
      const productId = this.catalog.findOrCreateProduct(productName);
      const id = this.db.run(
        `INSERT INTO receipts (product_id, received_on, quantity, unit_cost)
         VALUES (:productId, :date, :quantity, :unitCost)`,
        { productId, date, quantity, unitCost },
      );
      this.costing.rebuild(productId);
      return id;
    });
  }

  listReceipts(from: string, to: string): Receipt[] {
    return this.db.all<Receipt>(
      `SELECT r.id, r.received_on AS receivedOn, r.product_id AS productId, p.name AS productName,
              r.quantity, r.unit_cost AS unitCost, r.quantity * r.unit_cost AS total
       FROM receipts r
       JOIN products p ON p.id = r.product_id
       WHERE r.received_on BETWEEN :from AND :to
       ORDER BY r.received_on DESC, r.id DESC`,
      { from, to },
    );
  }

  stockOn(to: string): StockLot[] {
    return this.db.all<StockLot>(STOCK_REPORT, { to });
  }
}
