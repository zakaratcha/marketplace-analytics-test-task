import './Form.scss';
import { cn } from '@bem-react/classname';
import type { FormEventHandler, ReactNode } from 'react';
import { Button } from '../Button/Button';
import { Message } from '../Message/Message';

const cnForm = cn('Form');

interface FormProps {
  submitText: string;
  pending: boolean;
  error: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}

export function Form({ submitText, pending, error, onSubmit, children }: FormProps) {
  return (
    <form className={cnForm()} onSubmit={onSubmit}>
      {children}
      {error && (
        <Message error role="alert">
          {error}
        </Message>
      )}
      <div className={cnForm('Actions')}>
        <Button type="submit" primary disabled={pending}>
          {pending ? 'Сохраняем…' : submitText}
        </Button>
      </div>
    </form>
  );
}

/** Поля в один ряд. Когда места мало, переносятся. */
export function FormRow({ children }: { children: ReactNode }) {
  return <div className={cnForm('Row')}>{children}</div>;
}

export function FormGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className={cnForm('Group')}>
      <legend className={cnForm('Legend')}>{legend}</legend>
      <FormRow>{children}</FormRow>
    </fieldset>
  );
}
