import { useState } from 'react';
import type { ReportRow } from '../../../../src/analytics/analytics.types';
import { margin } from '../../../../src/analytics/metrics';
import { integer, money, percent } from '../../format';
import { type Grouping, groupReport, type Scope } from '../../metrics';
import { Bar } from '../Bar/Bar';
import { Button } from '../Button/Button';
import { Message } from '../Message/Message';
import { Panel } from '../Panel/Panel';
import { Segments } from '../Segments/Segments';
import { Cell, Table } from '../Table/Table';

const GROUPINGS: { value: Grouping; name: string }[] = [
  { value: 'product', name: 'По товарам' },
  { value: 'marketplace', name: 'По площадкам' },
  { value: 'both', name: 'Товар и площадка' },
];

interface Props {
  report: ReportRow[];
  onOpen: (scope: Scope) => void;
}

export function Profitability({ report, onOpen }: Props) {
  const [grouping, setGrouping] = useState<Grouping>('product');
  const groups = groupReport(report, grouping);
  const largest = Math.max(...groups.map(({ profit }) => Math.abs(profit)), 1);

  return (
    <Panel
      title="Что приносит прибыль"
      actions={
        <Segments
          label="Группировка"
          items={GROUPINGS.map(({ value, name }) => ({
            name,
            active: grouping === value,
            onClick: () => setGrouping(value),
          }))}
        />
      }
    >
      {groups.length === 0 ? (
        <Message>За этот период продаж нет.</Message>
      ) : (
        <Table>
          <thead>
            <tr>
              <Cell head>{grouping === 'marketplace' ? 'Площадка' : 'Товар'}</Cell>
              <Cell head number>
                Прибыль
              </Cell>
              <Cell head chart aria-hidden="true" />
              <Cell head number>
                Маржа
              </Cell>
              <Cell head number>
                Выручка
              </Cell>
              <Cell head number>
                Себестоимость
              </Cell>
              <Cell head number>
                Расходы
              </Cell>
              <Cell head number>
                Продано, шт.
              </Cell>
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => {
              const { key, name, productId, marketplace } = group;
              return (
                <tr key={key}>
                  <Cell>
                    <Button
                      link
                      onClick={() => onOpen({ title: `Прибыль: ${name}`, metric: 'profit', productId, marketplace })}
                    >
                      {name}
                    </Button>
                  </Cell>
                  <Cell number negative={group.profit < 0}>
                    <b>{money(group.profit)}</b>
                  </Cell>
                  <Cell chart aria-hidden="true">
                    <Bar share={Math.abs(group.profit) / largest} loss={group.profit < 0} />
                  </Cell>
                  <Cell number>{percent(margin(group))}</Cell>
                  <Cell number>{money(group.revenue)}</Cell>
                  <Cell number>{money(group.cost)}</Cell>
                  <Cell number>{money(group.expenses)}</Cell>
                  <Cell number>{integer(group.quantity)}</Cell>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </Panel>
  );
}
