import type { ReportRow } from '../../src/analytics/analytics.types';
import { sumMetrics } from '../../src/analytics/metrics';
import type { Metrics } from '../../src/sales/sales.types';

export type MetricKey = 'revenue' | 'cost' | 'commission' | 'logistics' | 'ads' | 'expenses' | 'profit';

export const EXPENSE_TYPES = [
  { key: 'commission', name: 'Комиссия' },
  { key: 'logistics', name: 'Логистика' },
  { key: 'ads', name: 'Реклама' },
] as const;

/** Какие продажи раскрыть и какой показатель в них выделить. */
export interface Scope {
  title: string;
  metric: MetricKey;
  productId?: number;
  marketplace?: string;
}

export type Grouping = 'product' | 'marketplace' | 'both';

export interface Group extends Metrics {
  key: string;
  name: string;
  productId?: number;
  marketplace?: string;
}

export function groupReport(report: ReportRow[], grouping: Grouping): Group[] {
  const describe = (row: ReportRow): Omit<Group, keyof Metrics> => {
    const { productId, productName, marketplace, marketplaceName } = row;
    if (grouping === 'product') {
      return { key: String(productId), name: productName, productId };
    }
    if (grouping === 'marketplace') {
      return { key: marketplace, name: marketplaceName, marketplace };
    }
    return { key: `${productId}:${marketplace}`, name: `${productName}, ${marketplaceName}`, productId, marketplace };
  };

  return [...Map.groupBy(report, (row) => describe(row).key).values()]
    .map((rows) => ({ ...describe(rows[0]!), ...sumMetrics(rows) }))
    .sort((a, b) => b.profit - a.profit);
}
