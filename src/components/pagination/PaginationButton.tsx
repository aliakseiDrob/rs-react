import { Link } from 'react-router';
import { buildPageHref } from './helpers/build-page-href';

interface NavButtonProps {
  label: string;
  ariaLabel: string;
  targetPage: number;
  disabled: boolean;
  pathname: string;
  search: string;
}

export function PaginationButton({
  label,
  ariaLabel,
  targetPage,
  disabled,
  pathname,
  search,
}: NavButtonProps) {
  if (disabled) {
    return (
      <span className="pagination__btn is-disabled" aria-disabled="true" aria-label={ariaLabel}>
        {label}
      </span>
    );
  }

  return (
    <Link
      to={buildPageHref(pathname, search, targetPage)}
      className="pagination__btn"
      aria-label={ariaLabel}
    >
      {label}
    </Link>
  );
}
