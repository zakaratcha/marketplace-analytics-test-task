import './Input.scss';
import { cn } from '@bem-react/classname';
import type { ComponentProps } from 'react';

const cnInput = cn('Input');

interface InputProps extends Omit<ComponentProps<'input'>, 'className'> {
  /** Ширина по содержимому, а не на всю строку формы. */
  inline?: boolean;
}

export function Input({ inline, ...props }: InputProps) {
  return <input {...props} className={cnInput({ inline })} />;
}

export function Select(props: Omit<ComponentProps<'select'>, 'className'>) {
  return <select {...props} className={cnInput()} />;
}
