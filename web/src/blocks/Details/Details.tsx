import './Details.scss';
import { cn } from '@bem-react/classname';
import { margin, sumMetrics } from '../../../../src/analytics/metrics';
import type { Metrics, Sale } from '../../../../src/sales/sales.types';
import { money, percent } from '../../format';
import type { MetricKey, Scope } from '../../metrics';
import { SalesTable } from '../SalesTable/SalesTable';

const cnDetails = cn('Details');

const FORMULAS: Record<MetricKey, (totals: Metrics) => string> = {
  revenue: ({ revenue }) => `Количество × цена продажи по каждой строке, всего ${money(revenue)}`,
  cost: ({ cost }) => `Сумма партий, списанных по FIFO от старых к новым, всего ${money(cost)}`,
  commission: ({ commission }) => `Комиссии площадок по продажам, всего ${money(commission)}`,
  logistics: ({ logistics }) => `Логистика по продажам, всего ${money(logistics)}`,
  ads: ({ ads }) => `Реклама по продажам, всего ${money(ads)}`,
  expenses: ({ commission, logistics, ads, expenses }) =>
    `Комиссия ${money(commission)} + логистика ${money(logistics)} + реклама ${money(ads)} = ${money(expenses)}`,
  profit: (totals) =>
    `Выручка ${money(totals.revenue)} − себестоимость ${money(totals.cost)} − расходы ${money(totals.expenses)} = ` +
    `${money(totals.profit)}, маржинальность ${percent(margin(totals))}`,
};

export function Details({ scope, sales }: { scope: Scope; sales: Sale[] }) {
  const { metric, productId, marketplace } = scope;
  const selected = sales.filter(
    (sale) =>
      (productId === undefined || sale.productId === productId) &&
      (marketplace === undefined || sale.marketplace === marketplace),
  );

  return (
    <>
      <p className={cnDetails('Formula')}>{FORMULAS[metric](sumMetrics(selected))}</p>
      <SalesTable sales={selected} metric={metric} />
    </>
  );
}
