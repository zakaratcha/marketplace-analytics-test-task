import './Field.scss';
import { cn } from '@bem-react/classname';
import type { ReactNode } from 'react';

const cnField = cn('Field');

interface Props {
  label: string;
  hint?: string;
  children: ReactNode;
}

export function Field({ label, hint, children }: Props) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: поле ввода приходит в children
    <label className={cnField()}>
      {label}
      {children}
      {hint && <small className={cnField('Hint')}>{hint}</small>}
    </label>
  );
}
