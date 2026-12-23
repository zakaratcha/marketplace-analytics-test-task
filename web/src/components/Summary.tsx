import type { CSSProperties } from 'react';
import type { Dashboard } from '../../../src/analytics/analytics.types';
import { margin } from '../../../src/analytics/metrics';
import { count, money, pastDate, percent } from '../format';
import type { MetricKey, Scope } from '../metrics';

interface Props {
  totals: Dashboard['totals'];
  stock: Dashboard['stock'];
  /** Конец периода, на который посчитаны остатки. Пусто, если период не ограничен. */
  asOf: string;
  onOpen: (scope: Scope) => void;
}

/** Главные цифры в виде равенства: сразу видно, из чего сложилась прибыль. */
export function Summary({ totals, stock, asOf, onOpen }: Props) {
  const terms: { metric: MetricKey; name: string; sign?: string }[] = [
    { metric: 'revenue', name: 'Выручка' },
    { metric: 'cost', name: 'Себестоимость', sign: '−' },
    { metric: 'expenses', name: 'Расходы площадок', sign: '−' },
  ];

  return (
    <section className="summary" aria-label="Главные показатели">
      <div className="panel equation">
        <button
          type="button"
          className="figure hero"
          style={{ '--length': money(totals.profit).length } as CSSProperties}
          onClick={() => onOpen({ title: 'Прибыль', metric: 'profit' })}
        >
          <span className="figure-name">Прибыль</span>
          <strong className={totals.profit < 0 ? 'negative' : undefined}>{money(totals.profit)}</strong>
          <span className="figure-note">маржинальность {percent(margin(totals))}</span>
        </button>
        <span className="sign">=</span>
        {terms.map(({ metric, name, sign }) => (
          <div className="term" key={metric}>
            {sign && <span className="sign">{sign}</span>}
            <button type="button" className="figure" onClick={() => onOpen({ title: name, metric })}>
              <span className="figure-name">{name}</span>
              <strong>{money(totals[metric])}</strong>
            </button>
          </div>
        ))}
      </div>
      <a className="panel figure stock-figure" href="#stock">
        <span className="figure-name">Деньги в остатках {pastDate(asOf)}</span>
        <strong>{money(stock.value)}</strong>
        <span className="figure-note">{count(stock.quantity)} на складе</span>
      </a>
    </section>
  );
}
