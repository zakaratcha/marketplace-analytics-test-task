import { describe, expect, it } from 'vitest';
import { allocateFifo, StockShortageError } from '../src/costing/fifo.js';

describe('allocateFifo', () => {
  it('берёт сначала раннюю партию и добирает остаток из следующей', () => {
    const receipts = [
      { id: 2, date: '2026-12-03', quantity: 3 },
      { id: 1, date: '2026-12-01', quantity: 1 },
    ];
    const sales = [
      { id: 1, date: '2026-12-05', quantity: 2 },
      { id: 2, date: '2026-12-06', quantity: 1 },
    ];

    expect(allocateFifo(receipts, sales)).toEqual([
      { saleId: 1, receiptId: 1, quantity: 1 },
      { saleId: 1, receiptId: 2, quantity: 1 },
      { saleId: 2, receiptId: 2, quantity: 1 },
    ]);
  });

  it('списывает по дате продажи, а не по порядку ввода', () => {
    const receipts = [
      { id: 1, date: '2026-12-01', quantity: 1 },
      { id: 2, date: '2026-12-02', quantity: 1 },
    ];
    const sales = [
      { id: 1, date: '2026-12-10', quantity: 1 },
      { id: 2, date: '2026-12-05', quantity: 1 },
    ];

    expect(allocateFifo(receipts, sales)).toEqual([
      { saleId: 2, receiptId: 1, quantity: 1 },
      { saleId: 1, receiptId: 2, quantity: 1 },
    ]);
  });

  it('не продаёт товар, который поступит позже', () => {
    const receipts = [
      { id: 1, date: '2026-12-01', quantity: 1 },
      { id: 2, date: '2026-12-10', quantity: 5 },
    ];

    expect(() => allocateFifo(receipts, [{ id: 1, date: '2026-12-05', quantity: 2 }])).toThrow(StockShortageError);
  });

  it('разрешает продать партию в день поступления', () => {
    const receipts = [{ id: 1, date: '2026-12-05', quantity: 1 }];

    expect(allocateFifo(receipts, [{ id: 1, date: '2026-12-05', quantity: 1 }])).toHaveLength(1);
  });
});
