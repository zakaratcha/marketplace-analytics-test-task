import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
    expect(messages({ date: '2027-12-01' })).toEqual(['Дата не может быть в будущем']);
  });

  it('называет превышенный лимит', () => {
    expect(messages({ quantity: 2_000_000 })).toEqual(['Количество не может быть больше 1 000 000']);
  });
});
