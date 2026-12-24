import './ResetConfirm.scss';
import { cn } from '@bem-react/classname';
import { useState } from 'react';
import { NoAnswerError, resetDemo } from '../../api';
import { Button } from '../Button/Button';
import { Message } from '../Message/Message';

const cnResetConfirm = cn('ResetConfirm');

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
      const { message } = reason as Error;
      setError(
        reason instanceof NoAnswerError
          ? `${message} Данные могли уже вернуться к тестовым.`
          : `Данные не изменились. ${message}`,
      );
      setPending(false);
    }
  };

  return (
    <>
      <p>Все добавленные поступления и продажи удалятся, останутся данные из data/seed.json.</p>
      {error && (
        <Message error role="alert">
          {error}
        </Message>
      )}
      <div className={cnResetConfirm('Actions')}>
        <Button onClick={onCancel}>Отмена</Button>
        <Button primary disabled={pending} onClick={handleReset}>
          {pending ? 'Возвращаем…' : 'Удалить и вернуть'}
        </Button>
      </div>
    </>
  );
}
