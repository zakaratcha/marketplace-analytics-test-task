import './Summary.scss';
import { cn } from '@bem-react/classname';
import type { CSSProperties } from 'react';
import type { Dashboard } from '../../../../src/analytics/analytics.types';
import { margin } from '../../../../src/analytics/metrics';
import { count, money, pastDate, percent } from '../../format';
import type { MetricKey, Scope } from '../../metrics';

const cnSummary = cn('Summary');

interface Props {
  totals: Dashboard['totals'];
  stock: Dashboard['stock'];
  /** Конец периода, на который посчитаны остатки. Пусто, если период не ограничен. */
  asOf: string;
  onOpen: (scope: Scope) => void;
}

/** Главные цифры в виде равенства: сразу видно, из чего сложилась прибыль. */
export function Summary({ totals, stock, asOf, onOpen }: Props) {
  const terms: { metric: MetricKey; name: string; sign: string }[] = [
    { metric: 'revenue', name: 'Выручка', sign: '=' },
    { metric: 'cost', name: 'Себестоимость', sign: '−' },
    { metric: 'expenses', name: 'Расходы площадок', sign: '−' },
  ];

  return (
    <section className={cnSummary()} aria-label="Главные показатели">
      <div className={cnSummary('Equation')}>
        <button
          type="button"
          className={cnSummary('Figure', { hero: true })}
          style={{ '--length': money(totals.profit).length } as CSSProperties}
          onClick={() => onOpen({ title: 'Прибыль', metric: 'profit' })}
        >
          <span className={cnSummary('Name')}>Прибыль</span>
          <strong className={cnSummary('Value', { hero: true, negative: totals.profit < 0 })}>
            {money(totals.profit)}
          </strong>
          <span className={cnSummary('Note')}>маржинальность {percent(margin(totals))}</span>
        </button>
        {terms.map(({ metric, name, sign }) => (
          <div className={cnSummary('Term')} key={metric}>
            <span className={cnSummary('Sign')}>{sign}</span>
            <button
              type="button"
              className={cnSummary('Figure', { term: true })}
              onClick={() => onOpen({ title: name, metric })}
            >
              <span className={cnSummary('Name')}>{name}</span>
              <strong className={cnSummary('Value', { term: true })}>{money(totals[metric])}</strong>
            </button>
          </div>
        ))}
      </div>
      <a className={cnSummary('Figure', { stock: true })} href="#stock">
        <span className={cnSummary('Name')}>Деньги в остатках {pastDate(asOf)}</span>
        <strong className={cnSummary('Value')}>{money(stock.value)}</strong>
        <span className={cnSummary('Note')}>{count(stock.quantity)} на складе</span>
      </a>
    </section>
  );
}
