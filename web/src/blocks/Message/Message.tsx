import './Message.scss';
import { cn } from '@bem-react/classname';
import type { ReactNode } from 'react';

const cnMessage = cn('Message');

interface Props {
  error?: boolean;
  role?: 'alert';
  children: ReactNode;
}

/** Пояснение вместо данных или текст ошибки. */
export function Message({ error, role, children }: Props) {
  return (
    <p className={cnMessage({ error })} role={role}>
      {children}
    </p>
  );
}
