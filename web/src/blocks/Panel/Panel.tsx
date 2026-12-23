import './Panel.scss';
import { cn } from '@bem-react/classname';
import type { ReactNode } from 'react';

const cnPanel = cn('Panel');

interface Props {
  title: string;
  id?: string;
  /** Переключатели справа от заголовка. */
  actions?: ReactNode;
  children: ReactNode;
}

export function Panel({ title, id, actions, children }: Props) {
  const heading = <h2 className={cnPanel('Title')}>{title}</h2>;

  return (
    <section className={cnPanel()} id={id}>
      {actions ? (
        <div className={cnPanel('Head')}>
          {heading}
          {actions}
        </div>
      ) : (
        heading
      )}
      {children}
    </section>
  );
}
