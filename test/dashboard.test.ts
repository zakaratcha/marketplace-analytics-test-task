import 'reflect-metadata';
import { beforeEach, describe, expect, it } from 'vitest';
import { AnalyticsService } from '../src/analytics/analytics.service.js';
import { margin } from '../src/analytics/metrics.js';
import { CatalogService } from '../src/catalog/catalog.service.js';
import { CostingService } from '../src/costing/costing.service.js';
import { DatabaseService } from '../src/database/database.service.js';
import { InventoryService } from '../src/inventory/inventory.service.js';
import { SalesService } from '../src/sales/sales.service.js';

const rub = (value: number) => value * 100;
const ALL_TIME = { from: '0001-01-01', to: '9999-12-31' };

let inventory: InventoryService;
let sales: SalesService;
let analytics: AnalyticsService;
const productA = 'Товар А';
const productB = 'Товар Б';

// Данные заданы здесь, а не взяты из data/seed.json: его можно менять, не ломая тесты.
beforeEach(() => {
  const db = new DatabaseService(':memory:');
  const catalog = new CatalogService(db);
  const costing = new CostingService(db);
  inventory = new InventoryService(db, catalog, costing);
  sales = new SalesService(db, catalog, costing);
  analytics = new AnalyticsService(db, inventory, sales);

  catalog.addMarketplace({ code: 'ozon', name: 'Ozon' });
  catalog.addMarketplace({ code: 'wb', name: 'Wildberries' });
  inventory.addReceipt({ date: '2026-12-01', productName: 'Товар А', quantity: 1, unitCost: rub(800) });
  inventory.addReceipt({ date: '2026-12-03', productName: 'Товар А', quantity: 3, unitCost: rub(1000) });
  inventory.addReceipt({ date: '2026-12-04', productName: 'Товар Б', quantity: 5, unitCost: rub(600) });
  sell('2026-12-05', 'ozon', productA, 2, 1500, [300, 100, 150]);
  sell('2026-12-06', 'wb', productA, 1, 1500, [150, 50, 100]);
  sell('2026-12-07', 'ozon', productB, 2, 1200, [240, 120, 80]);
});

function sell(
  date: string,
  marketplace: string,
  productName: string,
  quantity: number,
  price: number,
  [commission, logistics, ads]: [number, number, number],
) {
  return sales.addSale({
    date,
    marketplace,
    productName,
    quantity,
    unitPrice: rub(price),
    expenses: { commission: rub(commission), logistics: rub(logistics), ads: rub(ads) },
  });
}

describe('отчёт на данных из задания', () => {
  it('считает итоги компании', () => {
    const { totals } = analytics.getDashboard(ALL_TIME);

    expect(totals).toEqual({
      quantity: 5,
      revenue: rub(6900),
      cost: rub(4000),
      commission: rub(690),
      logistics: rub(270),
      ads: rub(330),
      expenses: rub(1290),
      profit: rub(1610),
    });
    expect(margin(totals)).toBeCloseTo(0.2333, 4);
  });

  it('считает прибыль по товару и площадке', () => {
    const { report } = analytics.getDashboard(ALL_TIME);
    const profits = report.map(({ productName, marketplace, profit }) => [productName, marketplace, profit]);

    expect(profits).toEqual([
      ['Товар Б', 'ozon', rub(760)],
      ['Товар А', 'ozon', rub(650)],
      ['Товар А', 'wb', rub(200)],
    ]);
  });

  it('оценивает остатки по цене оставшихся партий', () => {
    const { stock } = analytics.getDashboard(ALL_TIME);

    expect(stock.value).toBe(rub(2800));
    expect(stock.lots.map(({ productName, remaining, value }) => [productName, remaining, value])).toEqual([
      ['Товар А', 1, rub(1000)],
      ['Товар Б', 3, rub(1800)],
    ]);
  });
});

describe('период', () => {
  it('отбирает продажи, но помнит партии, списанные раньше', () => {
    // Партия по 800 ₽ ушла 05.12, поэтому продажа 06.12 стоит 1000 ₽.
    const { totals } = analytics.getDashboard({ from: '2026-12-06', to: '2026-12-06' });

    expect(totals.cost).toBe(rub(1000));
    expect(totals.profit).toBe(rub(200));
  });

  it('показывает остатки на конец периода', () => {
    const { stock } = analytics.getDashboard({ from: '2026-12-01', to: '2026-12-04' });

    expect(stock.value).toBe(rub(800 + 3 * 1000 + 5 * 600));
  });
});

describe('новые операции', () => {
  it('поступление задним числом меняет себестоимость прошлых продаж', () => {
    inventory.addReceipt({ date: '2026-11-30', productName: 'Товар А', quantity: 2, unitCost: rub(500) });

    const { totals, stock } = analytics.getDashboard(ALL_TIME);
    // Товар А: 2 × 500 на Ozon и 1 × 800 на WB вместо 1800 и 1000.
    expect(totals.cost).toBe(rub(1000 + 800 + 1200));
    expect(totals.profit).toBe(rub(2610));
    expect(stock.value).toBe(rub(3 * 1000 + 3 * 600));
  });

  it('поступление с другим регистром и пробелами попадает к тому же товару', () => {
    inventory.addReceipt({ date: '2026-12-08', productName: ' товар  а ', quantity: 1, unitCost: rub(900) });

    const { stock } = analytics.getDashboard(ALL_TIME);
    expect(stock.lots.filter(({ productName }) => productName === productA)).toHaveLength(2);
  });

  it('продажа сверх остатка отклоняется и ничего не меняет', () => {
    const before = analytics.getDashboard(ALL_TIME);

    expect(() => sell('2026-12-08', 'wb', productA, 2, 1500, [0, 0, 0])).toThrow('Не хватает товара');
    expect(analytics.getDashboard(ALL_TIME)).toEqual(before);
  });

  it('операция, с которой отчёт перестал бы открываться, отклоняется', () => {
    const huge = { date: '2026-12-08', productName: 'Товар В', quantity: 1_000_000, unitCost: rub(10_000_000) };
    // Девять поступлений это 9 × 10¹⁵ копеек, десятое выходит за Number.MAX_SAFE_INTEGER.
    for (let i = 0; i < 9; i++) {
      inventory.addReceipt(huge);
    }

    const before = analytics.getDashboard(ALL_TIME);
    expect(() => inventory.addReceipt(huge)).toThrow('Общая сумма операций слишком большая');
    expect(analytics.getDashboard(ALL_TIME)).toEqual(before);
  });

  it('продажа задним числом не может забрать товар у более поздней', () => {
    // На 04.12 есть 4 шт. После продажи трёх остаётся одна, а 05.12 уже продано две.
    expect(() => sell('2026-12-04', 'wb', productA, 3, 1500, [0, 0, 0])).toThrow(
      'для продажи от 05.12.2026 нужно 2 шт., доступно 1',
    );
  });
});
