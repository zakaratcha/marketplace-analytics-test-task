import './PeriodFilter.scss';
import { cn } from '@bem-react/classname';
import type { Period } from '../../api';
import { isoDate } from '../../format';
import { DateInput } from '../DateInput/DateInput';
import { Segments } from '../Segments/Segments';

const cnPeriodFilter = cn('PeriodFilter');

interface Props {
  period: Period;
  onChange: (period: Period) => void;
}

function getPresets(): { name: string; period: Period }[] {
  const today = new Date();
  const shift = (days: number) => isoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days));
  const month = (offset: number, day: number) => isoDate(new Date(today.getFullYear(), today.getMonth() + offset, day));

  return [
    { name: 'Всё время', period: { from: '', to: '' } },
    { name: 'Вчера', period: { from: shift(-1), to: shift(-1) } },
    { name: '7 дней', period: { from: shift(-6), to: shift(0) } },
    { name: 'Этот месяц', period: { from: month(0, 1), to: month(1, 0) } },
    { name: 'Прошлый месяц', period: { from: month(-1, 1), to: month(0, 0) } },
  ];
}

export function PeriodFilter({ period, onChange }: Props) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: fieldset приносит свои отступы и рамку
    <div className={cnPeriodFilter()} role="group" aria-label="Период">
      <Segments
        items={getPresets().map(({ name, period: preset }) => ({
          name,
          active: preset.from === period.from && preset.to === period.to,
          onClick: () => onChange(preset),
        }))}
      />
      <label className={cnPeriodFilter('Label')}>
        с{' '}
        <DateInput
          value={period.from}
          max={period.to || undefined}
          onChange={(from) => onChange({ ...period, from })}
        />
      </label>
      <label className={cnPeriodFilter('Label')}>
        по <DateInput value={period.to} min={period.from || undefined} onChange={(to) => onChange({ ...period, to })} />
      </label>
    </div>
  );
}
