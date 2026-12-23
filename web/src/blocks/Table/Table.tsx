import './Table.scss';
import { cn } from '@bem-react/classname';
import type { ComponentProps, ReactNode, Ref } from 'react';

const cnTable = cn('Table');

interface TableProps {
  /** Узкая колонка названий: на телефоне рядом должна поместиться себестоимость с партиями. */
  compact?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** Широкая таблица прокручивается внутри себя, а не растягивает страницу. */
export function Table({ compact, ref, children }: TableProps) {
  return (
    <div className={cnTable({ compact })} ref={ref}>
      <table className={cnTable('Content')}>{children}</table>
    </div>
  );
}

interface CellProps extends Omit<ComponentProps<'td'>, 'className'> {
  head?: boolean;
  number?: boolean;
  /** Колонка показателя, который раскрыли. */
  active?: boolean;
  negative?: boolean;
  /** Вложенная строка, например партия под товаром. */
  sub?: boolean;
  total?: boolean;
  /** Ячейка со столбиком. На узком экране скрыта. */
  chart?: boolean;
}

export function Cell({ head, number, active, negative, sub, total, chart, ...props }: CellProps) {
  const Tag = head ? 'th' : 'td';
  return <Tag {...props} className={cnTable('Cell', { head, number, active, negative, sub, total, chart })} />;
}
