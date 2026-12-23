import type { ComponentProps } from 'react';
import { Input } from '../Input/Input';

/** Числовое поле без смены значения колесом мыши: в поле с фокусом прокрутка меняла бы введённую сумму. */
export function NumberInput(props: ComponentProps<typeof Input>) {
  return <Input {...props} type="number" onWheel={(event) => event.currentTarget.blur()} />;
}
