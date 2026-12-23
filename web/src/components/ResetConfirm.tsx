import { useState } from 'react';
import { resetDemo } from '../api';

interface Props {
  onDone: () => void;
  onCancel: () => void;
}

/** Ошибка остаётся в окне: README предлагает править data/seed.json, и в нём легко ошибиться. */
export function ResetConfirm({ onDone, onCancel }: Props) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const handleReset = async () => {
    setPending(true);
    setError('');
    try {
      await resetDemo();
      onDone();
    } catch (reason) {
      setError((reason as Error).message);
      setPending(false);
    }
  };

  return (
    <>
      <p>Все добавленные поступления и продажи удалятся, останутся данные из data/seed.json.</p>
      {error && (
        <p className="error" role="alert">
          Данные не изменились. {error}
        </p>
      )}
      <div className="form-actions">
        <button type="button" onClick={onCancel}>
          Отмена
        </button>
        <button type="button" className="primary" disabled={pending} onClick={handleReset}>
          {pending ? 'Возвращаем…' : 'Удалить и вернуть'}
        </button>
      </div>
    </>
  );
}
