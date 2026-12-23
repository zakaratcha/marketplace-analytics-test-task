import { type ReactNode, useId, useLayoutEffect, useRef } from 'react';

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
      className={wide ? 'wide' : undefined}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="dialog-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="link" onClick={onClose}>
          Закрыть
        </button>
      </div>
      {children}
    </dialog>
  );
}
