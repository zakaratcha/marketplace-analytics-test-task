import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Injectable, type OnModuleInit } from '@nestjs/common';
import { CatalogService } from '../catalog/catalog.service.js';
import type { Marketplace } from '../catalog/catalog.types.js';
import { DatabaseService } from '../database/database.service.js';
import { InventoryService } from '../inventory/inventory.service.js';
import { SalesService } from '../sales/sales.service.js';

interface Seed {
  marketplaces: Marketplace[];
  receipts: { date: string; product: string; quantity: number; unitCostRub: number }[];
  sales: {
    date: string;
    marketplace: string;
    product: string;
    quantity: number;
    unitPriceRub: number;
    expensesRub: { commission: number; logistics: number; ads: number };
  }[];
}

const SEED_PATH = join(import.meta.dirname, '../../data/seed.json');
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
    if (this.catalog.getCatalog().marketplaces.length === 0) this.reset();
  }

  /** Возвращает базу к содержимому data/seed.json. Файл читается при каждом сбросе. */
  reset(): void {
    const seed = JSON.parse(readFileSync(SEED_PATH, 'utf8')) as Seed;

    this.db.transaction(() => {
      for (const table of ['fifo_allocations', 'sale_expenses', 'sales', 'receipts', 'products', 'marketplaces']) {
        this.db.run(`DELETE FROM ${table}`);
      }
      seed.marketplaces.forEach((marketplace) => this.catalog.addMarketplace(marketplace));
      for (const { date, product, quantity, unitCostRub } of seed.receipts) {
        this.inventory.addReceipt({ date, productName: product, quantity, unitCost: toKopecks(unitCostRub) });
      }
      for (const { date, marketplace, product, quantity, unitPriceRub, expensesRub } of seed.sales) {
        this.sales.addSale({
          date,
          marketplace,
          productId: this.catalog.findOrCreateProduct(product),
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
