import { type ChangeEvent, useEffect, useRef } from 'react';
import { EARLIEST_DATE } from '../../../../src/common/dates';
import { Input } from '../Input/Input';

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

  useEffect(() => {
    if (ref.current && ref.current.value !== value) {
      ref.current.value = value;
    }
  }, [value]);

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    if (target.value === '' || target.value >= EARLIEST_DATE) {
      onChange(target.value);
    }
  };

  return (
    <Input
      inline
      ref={ref}
      type="date"
      defaultValue={value}
      min={min}
      max={max}
      onChange={handleChange}
      // У недописанной даты value пустой, поэтому поле перезаписывается без сравнения.
      onBlur={({ target }) => {
        target.value = value;
      }}
    />
  );
}
