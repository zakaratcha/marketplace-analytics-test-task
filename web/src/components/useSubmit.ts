import { type FormEvent, useState } from 'react';

/** Отправка формы: блокирует повторное нажатие и показывает ошибку сервера. */
export function useSubmit(save: (form: FormData) => Promise<unknown>, onSaved: () => void) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError('');
    try {
      await save(form);
      onSaved();
    } catch (reason) {
      setError((reason as Error).message);
      setPending(false);
    }
  };

  return { pending, error, handleSubmit };
}

export const text = (form: FormData, name: string) => String(form.get(name) ?? '');
export const integer = (form: FormData, name: string) => Number(form.get(name));
export const kopecks = (form: FormData, name: string) => Math.round(Number(form.get(name)) * 100);
