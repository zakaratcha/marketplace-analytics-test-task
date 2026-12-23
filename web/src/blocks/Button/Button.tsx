import './Button.scss';
import { cn } from '@bem-react/classname';
import type { ComponentProps } from 'react';

const cnButton = cn('Button');

interface Props extends Omit<ComponentProps<'button'>, 'className'> {
  primary?: boolean;
  link?: boolean;
}

export function Button({ primary, link, type = 'button', ...props }: Props) {
  return <button {...props} type={type} className={cnButton({ primary, link })} />;
}
