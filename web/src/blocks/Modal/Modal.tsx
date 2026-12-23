import './Modal.scss';
import { cn } from '@bem-react/classname';
import { type ReactNode, useId, useLayoutEffect, useRef } from 'react';
import { Button } from '../Button/Button';

const cnModal = cn('Modal');

interface Props {
  title: string;
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Нативный dialog сам удерживает фокус и закрывается по Escape. */
export function Modal({ title, wide, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Окно открывается до эффектов содержимого: в закрытом dialog нельзя измерять и прокручивать.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    // autoFocus срабатывает раньше showModal, и фокус достаётся кнопке «Закрыть».
    dialog?.querySelector<HTMLElement>('input, select')?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={cnModal({ wide })}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className={cnModal('Head')}>
        <h2 className={cnModal('Title')} id={titleId}>
          {title}
        </h2>
        <Button link onClick={onClose}>
          Закрыть
        </Button>
      </div>
      {children}
    </dialog>
  );
}
