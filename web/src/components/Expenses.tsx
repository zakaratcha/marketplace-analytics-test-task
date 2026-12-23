import type { ReportRow } from '../../../src/analytics/analytics.types';
import type { Metrics } from '../../../src/sales/sales.types';
import { money, percent } from '../format';
import { EXPENSE_TYPES, groupReport, type Scope } from '../metrics';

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
  // Доля от выручки сравнивает товары честнее суммы: у крупного товара расходы больше всегда.
  const heaviest = groupReport(report, 'both')
    .filter(({ revenue }) => revenue > 0)
    .sort((a, b) => b.expenses / b.revenue - a.expenses / a.revenue)
    .slice(0, 5);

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
          <h3>Больше всего расходов на рубль выручки</h3>
          <table>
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
                  <td className="number">{money(expenses)}</td>
                  <td className="number">
                    <b>{percent(expenses / revenue)}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}
