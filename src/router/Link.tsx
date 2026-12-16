import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { useRouter } from './RouterContext';
import { extractSearch, normalizePath } from './routeMatcher';

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
}

export function Link({ to, onClick, target, ...rest }: LinkProps) {
  const { pathname, search, navigate } = useRouter();
  const normalizedTarget = normalizePath(to);
  const targetSearch = extractSearch(to);
  const fullTarget = `${normalizedTarget}${targetSearch}`;
  const isCurrent = pathname === normalizedTarget && search === targetSearch;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      (target && target !== '_self')
    ) {
      return;
    }

    event.preventDefault();
    navigate(fullTarget);
  };

  return (
    <a
      href={fullTarget}
      target={target}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={handleClick}
      {...rest}
    />
  );
}
