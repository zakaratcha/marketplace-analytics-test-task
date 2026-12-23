import './Expenses.scss';
import { cn } from '@bem-react/classname';
import type { ReportRow } from '../../../../src/analytics/analytics.types';
import type { Metrics } from '../../../../src/sales/sales.types';
import { money, percent } from '../../format';
import { EXPENSE_TYPES, groupReport, type Scope } from '../../metrics';
import { Bar } from '../Bar/Bar';
import { Button } from '../Button/Button';
import { Message } from '../Message/Message';
import { Panel } from '../Panel/Panel';
import { Cell, Table } from '../Table/Table';

const cnExpenses = cn('Expenses');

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
    <Panel title="Где самые высокие расходы">
      {totals.expenses === 0 ? (
        <Message>За этот период расходов нет.</Message>
      ) : (
        <>
          <ul className={cnExpenses('Types')}>
            {types.map(({ key, name, amount }) => (
              <li key={key} className={cnExpenses('Type')}>
                <Button link onClick={() => onOpen({ title: name, metric: key })}>
                  {name}
                </Button>
                <span>
                  <Bar share={amount / largest} />
                </span>
                <b>{money(amount)}</b>
              </li>
            ))}
          </ul>
          <h3 className={cnExpenses('Subtitle')}>Товары с самыми большими расходами</h3>
          <Table>
            <thead>
              <tr>
                <Cell head>Товар и площадка</Cell>
                <Cell head number>
                  Расходы
                </Cell>
                <Cell head number>
                  От выручки
                </Cell>
              </tr>
            </thead>
            <tbody>
              {heaviest.map(({ key, name, expenses, revenue, productId, marketplace }) => (
                <tr key={key}>
                  <Cell>
                    <Button
                      link
                      onClick={() => onOpen({ title: `Расходы: ${name}`, metric: 'expenses', productId, marketplace })}
                    >
                      {name}
                    </Button>
                  </Cell>
                  <Cell number>
                    <b>{money(expenses)}</b>
                  </Cell>
                  <Cell number>{percent(revenue === 0 ? null : expenses / revenue)}</Cell>
                </tr>
              ))}
            </tbody>
          </Table>
        </>
      )}
    </Panel>
  );
}
