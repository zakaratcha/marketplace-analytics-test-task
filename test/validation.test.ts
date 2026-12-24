import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseSeed } from '../src/demo/seed.js';
import { createReceiptSchema } from '../src/inventory/inventory.schemas.js';

const receipt = { date: '2026-12-23', productName: 'Товар А', quantity: 1, unitCost: 100 };
const messages = (input: object) =>
  createReceiptSchema.safeParse({ ...receipt, ...input }).error?.issues.map(({ message }) => message);

describe('проверка новой операции', () => {
  // 01:30 24 декабря в Москве, на сервере по UTC ещё 23 декабря.
  beforeEach(() => vi.useFakeTimers({ now: new Date('2026-12-23T22:30:00Z') }));
  afterEach(() => vi.useRealTimers());

  it('принимает сегодняшнюю дату пользователя, даже если на сервере ещё вчера', () => {
    expect(messages({ date: '2026-12-24' })).toBeUndefined();
  });

  it('отклоняет опечатку в годе', () => {
    expect(messages({ date: '0206-12-01' })).toEqual(['Слишком старая дата, проверьте год']);
    expect(messages({ date: '2027-12-01' })).toEqual(['Дата не может быть в будущем']);
  });

  it('называет превышенный лимит', () => {
    expect(messages({ quantity: 2_000_000 })).toEqual(['Количество не может быть больше 1 000 000']);
  });
});

describe('проверка data/seed.json', () => {
  it('называет место ошибки', () => {
    const seed = {
      marketplaces: [{ code: 'ozon', name: 'Ozon' }],
      receipts: [{ date: '01.12.2026', product: 'Товар А', quantity: 1.5, unitCostRub: 800 }],
      sales: [],
    };

    expect(() => parseSeed(JSON.stringify(seed))).toThrow(
      expect.objectContaining({
        response: expect.objectContaining({
          message: [
            'data/seed.json, receipts.0.date: Укажите дату',
            'data/seed.json, receipts.0.quantity: Количество должно быть целым числом',
          ],
        }),
      }),
    );
  });

  it('требует площадку: пустой справочник означает новую базу', () => {
    const seed = { marketplaces: [], receipts: [], sales: [] };

    expect(() => parseSeed(JSON.stringify(seed))).toThrow(
      expect.objectContaining({
        response: expect.objectContaining({
          message: ['data/seed.json, marketplaces: Добавьте хотя бы одну площадку'],
        }),
      }),
    );
  });

  it('сообщает о сломанном JSON', () => {
    expect(() => parseSeed('{')).toThrow('файл не читается как JSON');
  });
});
