import { Injectable, type OnModuleInit } from '@nestjs/common';
import { CatalogService } from '../catalog/catalog.service.js';
import { DatabaseService } from '../database/database.service.js';
import { InventoryService } from '../inventory/inventory.service.js';
import { SalesService } from '../sales/sales.service.js';
import { readSeed } from './seed.js';

const toKopecks = (rubles: number) => Math.round(rubles * 100);

/** Тестовые данные. В рабочей системе этого модуля нет. */
@Injectable()
export class DemoService implements OnModuleInit {
  constructor(
    private readonly db: DatabaseService,
    private readonly catalog: CatalogService,
    private readonly inventory: InventoryService,
    private readonly sales: SalesService,
  ) {}

  onModuleInit(): void {
    const { products, marketplaces } = this.catalog.getCatalog();
    // Только в новой базе. Если есть хотя бы один товар, сброс удалил бы введённые операции.
    if (products.length === 0 && marketplaces.length === 0) {
      this.reset();
    }
  }

  /** Возвращает базу к содержимому data/seed.json. Файл читается при каждом сбросе. */
  reset(): void {
    const seed = readSeed();

    this.db.transaction(() => {
      for (const table of [
        'operation_requests',
        'fifo_allocations',
        'sale_expenses',
        'sales',
        'receipts',
        'products',
        'marketplaces',
      ]) {
        this.db.run(`DELETE FROM ${table}`);
      }
      for (const marketplace of seed.marketplaces) {
        this.catalog.addMarketplace(marketplace);
      }
      for (const { date, product, quantity, unitCostRub } of seed.receipts) {
        this.inventory.addReceipt({ date, productName: product, quantity, unitCost: toKopecks(unitCostRub) });
      }
      for (const { date, marketplace, product, quantity, unitPriceRub, expensesRub } of seed.sales) {
        this.sales.addSale({
          date,
          marketplace,
          productName: product,
          quantity,
          unitPrice: toKopecks(unitPriceRub),
          expenses: {
            commission: toKopecks(expensesRub.commission),
            logistics: toKopecks(expensesRub.logistics),
            ads: toKopecks(expensesRub.ads),
          },
        });
      }
    });
  }
}
