import type { InputHTMLAttributes } from 'react';

/** Числовое поле без смены значения колесом мыши: в поле с фокусом прокрутка меняла бы введённую сумму. */
export function NumberInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} type="number" onWheel={(event) => event.currentTarget.blur()} />;
}
