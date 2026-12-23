import type { Metrics } from '../sales/sales.types.js';

/** Складывает показатели. Маржа здесь не хранится: доли складывать нельзя, её считают от итогов. */
export function sumMetrics(rows: Metrics[]): Metrics {
  const total: Metrics = {
    quantity: 0,
    revenue: 0,
    cost: 0,
    commission: 0,
    logistics: 0,
    ads: 0,
    expenses: 0,
    profit: 0,
  };
  for (const row of rows) {
    for (const key of Object.keys(total) as (keyof Metrics)[]) {
      total[key] += row[key];
    }
  }
  return total;
}

/** Маржинальность: доля прибыли в выручке. Без выручки не определена. */
export function margin({ profit, revenue }: Pick<Metrics, 'profit' | 'revenue'>): number | null {
  return revenue === 0 ? null : profit / revenue;
}
