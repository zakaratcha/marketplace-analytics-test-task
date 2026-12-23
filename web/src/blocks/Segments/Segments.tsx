import './Segments.scss';
import { cn } from '@bem-react/classname';

const cnSegments = cn('Segments');

interface Props {
  /** Название группы для скринридера. Не нужно, если группа уже подписана снаружи. */
  label?: string;
  items: { name: string; active: boolean; onClick: () => void }[];
}

/** Ряд кнопок, из которых выбрана одна. */
export function Segments({ label, items }: Props) {
  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: подпись и роль group появляются только вместе
    <div className={cnSegments()} role={label && 'group'} aria-label={label}>
      {items.map(({ name, active, onClick }) => (
        <button
          key={name}
          type="button"
          className={cnSegments('Item', { active })}
          aria-pressed={active}
          onClick={onClick}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
