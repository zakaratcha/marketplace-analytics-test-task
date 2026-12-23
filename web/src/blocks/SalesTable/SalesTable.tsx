import './SalesTable.scss';
import { cn } from '@bem-react/classname';
import { useEffect, useRef } from 'react';
import { sumMetrics } from '../../../../src/analytics/metrics';
import type { Sale } from '../../../../src/sales/sales.types';
import { date, integer, money } from '../../format';
import type { MetricKey } from '../../metrics';
import { Message } from '../Message/Message';
import { Cell, Table } from '../Table/Table';

const cnSalesTable = cn('SalesTable');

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
  // biome-ignore lint/correctness/useExhaustiveDependencies: metric меняет, какой столбец выделен
  useEffect(() => {
    const active = scroller.current?.querySelector('.Table-Cell_active');
    active?.scrollIntoView({ inline: 'end', block: 'nearest' });
  }, [metric]);

  if (sales.length === 0) {
    return <Message>За этот период продаж нет.</Message>;
  }

  const totals = sumMetrics(sales);
  const isActive = (key: MetricKey) =>
    key === metric || (metric === 'expenses' && ['commission', 'logistics', 'ads'].includes(key));

  const explain = (sale: Sale, key: MetricKey) => {
    if (key === 'revenue') {
      return `${integer(sale.quantity)} × ${money(sale.unitPrice)}`;
    }
    if (key !== 'cost') {
      return null;
    }
    return sale.lots.map((lot) => (
      <span key={lot.receiptId} className={cnSalesTable('Lot')}>
        {integer(lot.quantity)} × {money(lot.unitCost)}, партия от {date(lot.receivedOn)}
      </span>
    ));
  };

  return (
    <Table compact ref={scroller}>
      <thead>
        <tr>
          <Cell head>Продажа</Cell>
          {COLUMNS.map(({ key, name }) => (
            <Cell key={key} head number active={isActive(key)}>
              {name}
            </Cell>
          ))}
        </tr>
      </thead>
      <tbody>
        {sales.map((sale) => (
          <tr key={sale.id}>
            <Cell>
              {sale.productName}
              <small className={cnSalesTable('Note')}>
                {date(sale.soldOn)}, {sale.marketplaceName}
              </small>
            </Cell>
            {COLUMNS.map(({ key }) => (
              <Cell key={key} number active={isActive(key)}>
                <span className={cnSalesTable('Value', { negative: key === 'profit' && sale.profit < 0 })}>
                  {money(sale[key])}
                </span>
                <small className={cnSalesTable('Note')}>{explain(sale, key)}</small>
              </Cell>
            ))}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <Cell total>Итого</Cell>
          {COLUMNS.map(({ key }) => (
            <Cell key={key} total number active={isActive(key)}>
              {money(totals[key])}
            </Cell>
          ))}
        </tr>
      </tfoot>
    </Table>
  );
}
