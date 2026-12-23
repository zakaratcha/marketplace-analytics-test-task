import type { Metrics } from '../../../src/sales/sales.types';
import { money, percent } from '../format';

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
      <section className="panel">
        <h2>Куда уходит выручка</h2>
        <p className="empty">
          {totals.quantity === 0
            ? 'За этот период продаж нет. Выберите другой период или добавьте продажу.'
            : 'За этот период нет ни выручки, ни затрат.'}
        </p>
      </section>
    );
  }

  // При убытке затраты больше выручки, поэтому доли считаются от суммы затрат.
  const isLoss = totals.profit < 0;
  const whole = parts.reduce((sum, { key }) => sum + totals[key], 0);

  return (
    <section className="panel">
      <h2>Куда уходит выручка</h2>
      {isLoss && (
        <p className="error">Затраты больше выручки на {money(-totals.profit)}. Доли ниже считаны от суммы затрат.</p>
      )}
      <div className="split" aria-hidden="true">
        {parts.map(({ key, name, color }) => (
          <span
            key={key}
            style={{ flexGrow: totals[key], background: color }}
            title={`${name}: ${money(totals[key])}, ${percent(totals[key] / whole)}`}
          />
        ))}
      </div>
      <ul className="legend">
        {parts.map(({ key, name, color }) => (
          <li key={key}>
            <i style={{ background: color }} />
            {name} <b>{money(totals[key])}</b> <span>{percent(totals[key] / whole)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
