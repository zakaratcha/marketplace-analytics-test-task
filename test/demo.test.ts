import 'reflect-metadata';
import { describe, expect, it } from 'vitest';
import { CatalogService } from '../src/catalog/catalog.service.js';
import { CostingService } from '../src/costing/costing.service.js';
import { DatabaseService } from '../src/database/database.service.js';
import { DemoService } from '../src/demo/demo.service.js';
import { InventoryService } from '../src/inventory/inventory.service.js';
import { SalesService } from '../src/sales/sales.service.js';

function createDemo() {
  const db = new DatabaseService(':memory:');
  const catalog = new CatalogService(db);
  const costing = new CostingService(db);
  const inventory = new InventoryService(db, catalog, costing);
  const demo = new DemoService(db, catalog, inventory, new SalesService(db, catalog, costing));
  return { catalog, inventory, demo };
}

describe('запуск приложения', () => {
  it('заполняет новую базу тестовыми данными', () => {
    const { catalog, demo } = createDemo();
    demo.onModuleInit();

    expect(catalog.getCatalog().marketplaces).not.toHaveLength(0);
  });

  it('не трогает введённые операции, даже если справочник площадок пуст', () => {
    const { inventory, demo } = createDemo();
    inventory.addReceipt({ date: '2026-12-10', productName: 'Проверочный товар', quantity: 5, unitCost: 100 });
    demo.onModuleInit();

    const receipts = inventory.listReceipts('2000-01-01', '2100-01-01');
    expect(receipts.map(({ productName }) => productName)).toEqual(['Проверочный товар']);
  });
});
