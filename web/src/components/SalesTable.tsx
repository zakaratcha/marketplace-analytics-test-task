import { useEffect, useRef } from 'react';
import { sumMetrics } from '../../../src/analytics/metrics';
import type { Sale } from '../../../src/sales/sales.types';
import { date, integer, money } from '../format';
import type { MetricKey } from '../metrics';

interface Props {
  sales: Sale[];
  /** Показатель, колонки которого нужно выделить. */
  metric?: MetricKey;
}

const COLUMNS: { key: Exclude<MetricKey, 'expenses'>; name: string }[] = [
  { key: 'profit', name: 'Прибыль' },
  { key: 'revenue', name: 'Выручка' },
  { key: 'cost', name: 'Себестоимость' },
  { key: 'commission', name: 'Комиссия' },
  { key: 'logistics', name: 'Логистика' },
  { key: 'ads', name: 'Реклама' },
];

/** Продажи с полным расчётом: цена, списанные партии, расходы и прибыль. */
export function SalesTable({ sales, metric }: Props) {
  const scroller = useRef<HTMLDivElement>(null);

  // На узком экране выделенный столбец может оказаться за краем.
  useEffect(() => {
    const active = scroller.current?.querySelector('th.active');
    active?.scrollIntoView({ inline: 'end', block: 'nearest' });
  }, [metric]);

  if (sales.length === 0) return <p className="empty">За этот период продаж нет.</p>;

  const totals = sumMetrics(sales);
  const isActive = (key: MetricKey) =>
    key === metric || (metric === 'expenses' && ['commission', 'logistics', 'ads'].includes(key));
  const cellClass = (key: MetricKey) => (isActive(key) ? 'number active' : 'number');

  const explain = (sale: Sale, key: MetricKey) => {
    if (key === 'revenue') return `${integer(sale.quantity)} × ${money(sale.unitPrice)}`;
    if (key !== 'cost') return null;
    return sale.lots.map((lot) => (
      <span key={lot.receiptId}>
        {integer(lot.quantity)} × {money(lot.unitCost)}, партия от {date(lot.receivedOn)}
      </span>
    ));
  };

  return (
    <div className="scroll" ref={scroller}>
      <table className="calculation">
        <thead>
          <tr>
            <th>Продажа</th>
            {COLUMNS.map(({ key, name }) => (
              <th key={key} className={cellClass(key)}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sales.map((sale) => (
            <tr key={sale.id}>
              <td>
                {sale.productName}
                <small>
                  {date(sale.soldOn)}, {sale.marketplaceName}
                </small>
              </td>
              {COLUMNS.map(({ key }) => (
                <td key={key} className={cellClass(key)}>
                  <span className={key === 'profit' && sale.profit < 0 ? 'negative' : undefined}>
                    {money(sale[key])}
                  </span>
                  <small>{explain(sale, key)}</small>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td>Итого</td>
            {COLUMNS.map(({ key }) => (
              <td key={key} className={cellClass(key)}>
                {money(totals[key])}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
