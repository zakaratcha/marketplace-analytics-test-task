import type { NestExpressApplication } from '@nestjs/platform-express';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Dashboard } from '../src/analytics/analytics.types.js';
import { createApp } from '../src/app.js';
import type { Catalog } from '../src/catalog/catalog.types.js';

// Приложение загружает data/seed.json, а его можно менять. Поэтому товары свои.
const receipt = { date: '2026-12-10', productName: 'Проверочный товар', quantity: 5, unitCost: 10_000 };

let app: NestExpressApplication;
let url: string;

beforeEach(async () => {
  vi.stubEnv('DB_PATH', ':memory:');
  app = await createApp();
  await app.listen(0, '127.0.0.1');
  url = `${await app.getUrl()}/api`;
});

afterEach(async () => {
  await app.close();
  vi.unstubAllEnvs();
});

const post = (path: string, body?: object, headers: Record<string, string> = {}) =>
  fetch(`${url}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body && JSON.stringify(body),
  });
const get = async <T>(path: string) => (await (await fetch(`${url}/${path}`)).json()) as T;
const countReceipts = async () => (await get<Dashboard>('dashboard')).receipts.length;

/** Продажа одной штуки товара из receipt. */
const createSale = async () => ({
  date: receipt.date,
  marketplace: (await get<Catalog>('catalog')).marketplaces[0]?.code,
  productName: receipt.productName,
  quantity: 1,
  unitPrice: 15_000,
  expenses: { commission: 0, logistics: 0, ads: 0 },
});

describe('повторная отправка формы', () => {
  it('с тем же ключом не создаёт дубль', async () => {
    const before = await countReceipts();
    const first = await post('receipts', receipt, { 'Idempotency-Key': 'a' });
    const second = await post('receipts', receipt, { 'Idempotency-Key': 'a' });

    expect(second.status).toBe(201);
    expect(await second.json()).toEqual(await first.json());
    expect(await countReceipts()).toBe(before + 1);
  });

  it('с тем же ключом, но другими значениями отклоняется', async () => {
    await post('receipts', receipt, { 'Idempotency-Key': 'a' });
    const changed = await post('receipts', { ...receipt, quantity: 6 }, { 'Idempotency-Key': 'a' });

    expect(changed.status).toBe(409);
  });

  it('после отказа сервера проходит с тем же ключом', async () => {
    await post('receipts', receipt);
    const sale = await createSale();

    expect((await post('sales', { ...sale, quantity: 100 }, { 'Idempotency-Key': 'a' })).status).toBe(409);
    expect((await post('sales', sale, { 'Idempotency-Key': 'a' })).status).toBe(201);
  });
});

describe('сброс данных', () => {
  it('недоступен с чужого сайта', async () => {
    await post('receipts', receipt);
    const before = await countReceipts();
    const response = await post('demo/reset', undefined, { Origin: 'https://example.com' });

    expect(response.status).toBe(403);
    expect(await countReceipts()).toBe(before);
  });

  it('форма, открытая до сброса, не продаёт другой товар', async () => {
    expect((await post('receipts', receipt)).status).toBe(201);
    const sale = await createSale();
    expect((await post('demo/reset')).status).toBe(204);
    // Новый товар получает номер, который был у проданного.
    expect((await post('receipts', { ...receipt, productName: 'Другой товар' })).status).toBe(201);

    const response = await post('sales', sale);
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ message: expect.stringContaining(receipt.productName) });
  });
});
