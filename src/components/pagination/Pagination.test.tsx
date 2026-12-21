import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { Pagination } from './Pagination';

function LocationDisplay() {
  const location = useLocation();
  return <output data-testid="location">{`${location.pathname}${location.search}`}</output>;
}

function renderPagination(
  page: number,
  totalPages: number,
  initialEntry = `/characters?page=${page}`,
) {
  const router = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <>
            <Pagination page={page} totalPages={totalPages} />
            <LocationDisplay />
          </>
        ),
      },
    ],
    { initialEntries: [initialEntry] },
  );

  const rendered = render(<RouterProvider router={router} />);

  return {
    ...rendered,
    user: userEvent.setup(),
    getLocation: () => screen.getByTestId('location').textContent,
  };
}

describe('Pagination boundaries', () => {
  afterEach(cleanup);

  it('returns null when totalPages is less than 1', () => {
    renderPagination(1, 0);
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });

  it('disables first/previous controls on page 1 and marks active page with aria-current', () => {
    renderPagination(1, 10, '/characters?page=1&search=Rick');

    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 10')).toBeInTheDocument();

    const currentPage = screen.getByRole('link', { name: '1' });
    expect(currentPage).toHaveAttribute('aria-current', 'page');
    expect(currentPage).toHaveClass('is-active');

    expect(screen.queryByRole('link', { name: 'First page' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Previous page' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Next page' })).toHaveAttribute(
      'href',
      '/characters?page=2&search=Rick',
    );
    expect(screen.getByRole('link', { name: 'Last page' })).toHaveAttribute(
      'href',
      '/characters?page=10&search=Rick',
    );
  });
});

describe('Pagination navigation', () => {
  afterEach(cleanup);

  it('disables next/last controls on the last page', () => {
    renderPagination(5, 5, '/characters?page=5');

    expect(screen.getByText('Page 5 of 5')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'First page' })).toHaveAttribute(
      'href',
      '/characters?page=1',
    );
    expect(screen.getByRole('link', { name: 'Previous page' })).toHaveAttribute(
      'href',
      '/characters?page=4',
    );
    expect(screen.queryByRole('link', { name: 'Next page' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Last page' })).not.toBeInTheDocument();
  });

  it('navigates to target page while preserving search param', async () => {
    const { user, getLocation } = renderPagination(3, 10, '/characters?page=3&search=Morty');

    await user.click(screen.getByRole('link', { name: 'Previous page' }));
    expect(getLocation()).toBe('/characters?page=2&search=Morty');

    await user.click(screen.getByRole('link', { name: 'Last page' }));
    expect(getLocation()).toBe('/characters?page=10&search=Morty');
  });
});
