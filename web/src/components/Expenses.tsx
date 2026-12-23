import type { ReportRow } from '../../../src/analytics/analytics.types';
import type { Metrics } from '../../../src/sales/sales.types';
import { money, percent } from '../format';
import { EXPENSE_TYPES, groupReport, type Scope } from '../metrics';

const TOP_SIZE = 5;

interface Props {
  report: ReportRow[];
  totals: Metrics;
  onOpen: (scope: Scope) => void;
}

export function Expenses({ report, totals, onOpen }: Props) {
  const types = EXPENSE_TYPES.map(({ key, name }) => ({ key, name, amount: totals[key] })).sort(
    (a, b) => b.amount - a.amount,
  );
  const largest = Math.max(...types.map(({ amount }) => amount), 1);
  const heaviest = groupReport(report, 'both')
    .filter(({ expenses }) => expenses > 0)
    .sort((a, b) => b.expenses - a.expenses)
    .slice(0, TOP_SIZE);

  return (
    <section className="panel">
      <h2>Где самые высокие расходы</h2>
      {totals.expenses === 0 ? (
        <p className="empty">За этот период расходов нет.</p>
      ) : (
        <>
          <ul className="bars">
            {types.map(({ key, name, amount }) => (
              <li key={key}>
                <button type="button" className="link" onClick={() => onOpen({ title: name, metric: key })}>
                  {name}
                </button>
                <span className="track">
                  <i className="bar" style={{ width: `${(amount / largest) * 100}%` }} />
                </span>
                <b>{money(amount)}</b>
              </li>
            ))}
          </ul>
          <h3>Товары с самыми большими расходами</h3>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Товар и площадка</th>
                  <th className="number">Расходы</th>
                  <th className="number">От выручки</th>
                </tr>
              </thead>
              <tbody>
                {heaviest.map(({ key, name, expenses, revenue, productId, marketplace }) => (
                  <tr key={key}>
                    <td>
                      <button
                        type="button"
                        className="link"
                        onClick={() => onOpen({ title: `Расходы: ${name}`, metric: 'expenses', productId, marketplace })}
                      >
                        {name}
                      </button>
                    </td>
                    <td className="number">
                      <b>{money(expenses)}</b>
                    </td>
                    <td className="number">{percent(revenue === 0 ? null : expenses / revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
