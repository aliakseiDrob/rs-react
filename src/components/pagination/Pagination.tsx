import { Link, useLocation } from 'react-router';
import './Pagination.css';
import { PaginationButton } from './PaginationButton';
import { buildPageHref } from './helpers/build-page-href';
import { getVisiblePages } from './helpers/get-visible-pages';

export interface PaginationProps {
  page: number;
  totalPages: number;
}

function getEdgeButtons(page: number, totalPages: number) {
  const isFirst = page <= 1;
  const isLast = page >= totalPages;

  return {
    prev: [
      { label: '«', ariaLabel: 'First page', targetPage: 1, disabled: isFirst },
      {
        label: '‹',
        ariaLabel: 'Previous page',
        targetPage: page - 1,
        disabled: isFirst,
      },
    ],
    next: [
      {
        label: '›',
        ariaLabel: 'Next page',
        targetPage: page + 1,
        disabled: isLast,
      },
      {
        label: '»',
        ariaLabel: 'Last page',
        targetPage: totalPages,
        disabled: isLast,
      },
    ],
  };
}

export function Pagination({ page, totalPages }: PaginationProps) {
  const { pathname, search } = useLocation();
  if (totalPages <= 1) return null;

  const pages = getVisiblePages(page, totalPages);
  const { prev, next } = getEdgeButtons(page, totalPages);
  const shared = { pathname, search };

  return (
    <nav className="pagination" aria-label="Pagination">
      <span className="pagination__status">
        Page {page} of {totalPages}
      </span>
      <div className="pagination__controls">
        {prev.map((btn) => (
          <PaginationButton key={btn.ariaLabel} {...btn} {...shared} />
        ))}
        {pages.map((item) => (
          <Link
            key={item}
            to={buildPageHref(pathname, search, item)}
            className={`pagination__btn${item === page ? ' is-active' : ''}`}
            aria-current={item === page ? 'page' : undefined}
          >
            {item}
          </Link>
        ))}
        {next.map((btn) => (
          <PaginationButton key={btn.ariaLabel} {...btn} {...shared} />
        ))}
      </div>
    </nav>
  );
}
