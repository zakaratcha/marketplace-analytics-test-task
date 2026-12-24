import { type FormEvent, useState } from 'react';
import { NoAnswerError } from '../../api';

// crypto.randomUUID недоступен, если открыть сервер по сети без HTTPS.
const createKey = () => crypto.getRandomValues(new Uint32Array(4)).join('-');

/** Отправка формы операции: блокирует повторное нажатие и показывает ошибку сервера. */
export function useSubmit(save: (form: FormData, key: string) => Promise<unknown>, onSaved: (date: string) => void) {
  const [key] = useState(createKey);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError('');
    try {
      await save(form, key);
      onSaved(text(form, 'date'));
    } catch (reason) {
      const { message } = reason as Error;
      setError(
        reason instanceof NoAnswerError
          ? `${message} Операция могла сохраниться. Нажмите кнопку ещё раз, дважды она не запишется.`
          : message,
      );
      setPending(false);
    }
  };

  return { pending, error, handleSubmit };
}

export const text = (form: FormData, name: string) => String(form.get(name) ?? '');
export const integer = (form: FormData, name: string) => Number(form.get(name));
export const kopecks = (form: FormData, name: string) => Math.round(Number(form.get(name)) * 100);
