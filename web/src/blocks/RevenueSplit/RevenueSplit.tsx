import './RevenueSplit.scss';
import { cn } from '@bem-react/classname';
import type { Metrics } from '../../../../src/sales/sales.types';
import { money, percent } from '../../format';
import { Message } from '../Message/Message';
import { Panel } from '../Panel/Panel';

const cnRevenueSplit = cn('RevenueSplit');

const PARTS = [
  { key: 'profit', name: 'Прибыль', color: 'var(--series-1)' },
  { key: 'cost', name: 'Себестоимость', color: 'var(--series-2)' },
  { key: 'commission', name: 'Комиссия', color: 'var(--series-3)' },
  { key: 'logistics', name: 'Логистика', color: 'var(--series-4)' },
  { key: 'ads', name: 'Реклама', color: 'var(--series-5)' },
] as const;

export function RevenueSplit({ totals }: { totals: Metrics }) {
  const parts = PARTS.filter(({ key }) => totals[key] > 0);

  if (parts.length === 0) {
    return (
      <Panel title="Куда уходит выручка">
        <Message>
          {totals.quantity === 0
            ? 'За этот период продаж нет. Выберите другой период или добавьте продажу.'
            : 'За этот период нет ни выручки, ни затрат.'}
        </Message>
      </Panel>
    );
  }

  // При убытке затраты больше выручки, поэтому доли считаются от суммы затрат.
  const isLoss = totals.profit < 0;
  const whole = parts.reduce((sum, { key }) => sum + totals[key], 0);

  return (
    <Panel title="Куда уходит выручка">
      {isLoss && (
        <Message error>Затраты больше выручки на {money(-totals.profit)}. Доли ниже считаны от суммы затрат.</Message>
      )}
      <div className={cnRevenueSplit('Bar')} aria-hidden="true">
        {parts.map(({ key, name, color }) => (
          <span
            key={key}
            className={cnRevenueSplit('Part')}
            style={{ flexGrow: totals[key], background: color }}
            title={`${name}: ${money(totals[key])}, ${percent(totals[key] / whole)}`}
          />
        ))}
      </div>
      <ul className={cnRevenueSplit('Legend')}>
        {parts.map(({ key, name, color }) => (
          <li key={key}>
            <i className={cnRevenueSplit('Color')} style={{ background: color }} />
            {name} <b>{money(totals[key])}</b>{' '}
            <span className={cnRevenueSplit('Share')}>{percent(totals[key] / whole)}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
