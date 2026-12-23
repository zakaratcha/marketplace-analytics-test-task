import { useState } from 'react';
import type { ReportRow } from '../../../src/analytics/analytics.types';
import { margin } from '../../../src/analytics/metrics';
import { integer, money, percent } from '../format';
import { type Grouping, groupReport, type Scope } from '../metrics';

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
    <section className="panel">
      <div className="panel-head">
        <h2>Что приносит прибыль</h2>
        <div className="segments" role="group" aria-label="Группировка">
          {GROUPINGS.map(({ value, name }) => (
            <button key={value} type="button" aria-pressed={grouping === value} onClick={() => setGrouping(value)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      {groups.length === 0 ? (
        <p className="empty">За этот период продаж нет.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>{grouping === 'marketplace' ? 'Площадка' : 'Товар'}</th>
                <th className="number">Прибыль</th>
                <th className="bar-cell" aria-hidden="true" />
                <th className="number">Маржа</th>
                <th className="number">Выручка</th>
                <th className="number">Себестоимость</th>
                <th className="number">Расходы</th>
                <th className="number">Продано, шт.</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => {
                const { key, name, productId, marketplace } = group;
                return (
                  <tr key={key}>
                    <td>
                      <button
                        type="button"
                        className="link"
                        onClick={() => onOpen({ title: `Прибыль: ${name}`, metric: 'profit', productId, marketplace })}
                      >
                        {name}
                      </button>
                    </td>
                    <td className={group.profit < 0 ? 'number negative' : 'number'}>
                      <b>{money(group.profit)}</b>
                    </td>
                    <td className="bar-cell" aria-hidden="true">
                      <i
                        className={group.profit < 0 ? 'bar loss' : 'bar'}
                        style={{ width: `${(Math.abs(group.profit) / largest) * 100}%` }}
                      />
                    </td>
                    <td className="number">{percent(margin(group))}</td>
                    <td className="number">{money(group.revenue)}</td>
                    <td className="number">{money(group.cost)}</td>
                    <td className="number">{money(group.expenses)}</td>
                    <td className="number">{integer(group.quantity)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
