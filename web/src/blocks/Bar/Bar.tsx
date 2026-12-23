import './Bar.scss';
import { cn } from '@bem-react/classname';

const cnBar = cn('Bar');

/** Столбик для сравнения строк. Доля считается от самой большой из них. */
export function Bar({ share, loss }: { share: number; loss?: boolean }) {
  return <i className={cnBar({ loss })} style={{ width: `${share * 100}%` }} />;
}
