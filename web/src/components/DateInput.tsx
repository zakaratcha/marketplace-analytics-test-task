import { type ChangeEvent, useEffect, useRef } from 'react';
import { EARLIEST_DATE } from '../../../src/common/dates';

interface Props {
  value: string;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
}

/**
 * Поле даты, которое сообщает только законченную дату. При вводе года
 * с клавиатуры браузер отдаёт 0002, 0020, 0202 и лишь потом 2026.
 */
export function DateInput({ value, min = EARLIEST_DATE, max, onChange }: Props) {
  const ref = useRef<HTMLInputElement>(null);

  const showValue = () => {
    if (ref.current && ref.current.value !== value) ref.current.value = value;
  };
  useEffect(showValue, [value]);

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    if (target.value === '' || target.value >= EARLIEST_DATE) onChange(target.value);
  };

  return (
    <input ref={ref} type="date" defaultValue={value} min={min} max={max} onChange={handleChange} onBlur={showValue} />
  );
}
