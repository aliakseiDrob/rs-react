import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { AboutPage } from './AboutPage';

function LocationDisplay() {
  const location = useLocation();
  return <output data-testid="location">{`${location.pathname}${location.search}`}</output>;
}

function renderAboutPage(initialEntry = '/about') {
  const router = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <>
            <AboutPage />
            <LocationDisplay />
          </>
        ),
      },
    ],
    { initialEntries: [initialEntry] },
  );

  render(<RouterProvider router={router} />);

  return {
    user: userEvent.setup(),
    getLocation: () => screen.getByTestId('location').textContent,
  };
}

describe('AboutPage', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders heading, description, author link, and RS School course link', () => {
    renderAboutPage();

    expect(screen.getByRole('heading', { level: 1, name: 'About' })).toBeInTheDocument();
    expect(
      screen.getByText(
        'Browse characters from the Rick and Morty universe, search by name, and open any card to view details.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Author' })).toBeInTheDocument();

    const authorLink = screen.getByRole('link', { name: 'aliakseiDrob' });
    expect(authorLink).toHaveAttribute('href', 'https://github.com/aliakseiDrob');
    expect(authorLink).toHaveAttribute('target', '_blank');
    expect(authorLink).toHaveAttribute('rel', 'noreferrer');

    const courseLink = screen.getByRole('link', {
      name: 'RS School React course',
    });
    expect(courseLink).toHaveAttribute('href', 'https://rs.school/courses/reactjs');
    expect(courseLink).toHaveAttribute('target', '_blank');
    expect(courseLink).toHaveAttribute('rel', 'noreferrer');
  });

  it('links and navigates back to /characters?page=1', async () => {
    const { user, getLocation } = renderAboutPage();
    const backLink = screen.getByRole('link', { name: 'Back to characters' });

    expect(backLink).toHaveAttribute('href', '/characters?page=1');

    await user.click(backLink);

    expect(getLocation()).toBe('/characters?page=1');
  });
});
