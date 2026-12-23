/** Движение товара: поступление или продажа. Дата в формате ГГГГ-ММ-ДД. */
export interface Movement {
  id: number;
  date: string;
  quantity: number;
}

export interface Allocation {
  saleId: number;
  receiptId: number;
  quantity: number;
}

export class StockShortageError extends Error {
  constructor(
    readonly sale: Movement,
    readonly available: number,
  ) {
    super(`Sale ${sale.id} needs ${sale.quantity}, only ${available} available on ${sale.date}`);
  }
}

const byDateThenId = (a: Movement, b: Movement) => a.date.localeCompare(b.date) || a.id - b.id;

/**
 * Распределяет продажи одного товара по партиям методом FIFO.
 * Партия доступна со дня поступления, включая продажи этого же дня.
 */
export function allocateFifo(receipts: Movement[], sales: Movement[]): Allocation[] {
  const lots = receipts.toSorted(byDateThenId).map((receipt) => ({ ...receipt, left: receipt.quantity }));
  const allocations: Allocation[] = [];

  for (const sale of sales.toSorted(byDateThenId)) {
    let needed = sale.quantity;

    for (const lot of lots) {
      if (needed === 0 || lot.date > sale.date) {
        break;
      }
      const taken = Math.min(needed, lot.left);
      if (taken === 0) {
        continue;
      }
      lot.left -= taken;
      needed -= taken;
      allocations.push({ saleId: sale.id, receiptId: lot.id, quantity: taken });
    }

    if (needed > 0) {
      throw new StockShortageError(sale, sale.quantity - needed);
    }
  }

  return allocations;
}
