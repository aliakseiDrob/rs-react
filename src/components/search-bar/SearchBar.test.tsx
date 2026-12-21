import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { SearchBar } from './SearchBar';

function LocationDisplay() {
  const location = useLocation();
  return <output data-testid="location">{`${location.pathname}${location.search}`}</output>;
}

function renderSearchBar(initialValue = '', initialEntry = '/characters?page=3') {
  const router = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <>
            <SearchBar initialValue={initialValue} />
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
    input: screen.getByRole('searchbox', { name: /search characters/iu }),
    button: screen.getByRole('button', { name: /^search$/iu }),
    getLocation: () => screen.getByTestId('location').textContent,
  };
}

describe('SearchBar', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders input initialized with initialValue and submit button', () => {
    const { input, button } = renderSearchBar('Morty');

    expect(input).toHaveValue('Morty');
    expect(input).toHaveAttribute('placeholder', 'Search by name (e.g. Rick)');
    expect(button).toBeInTheDocument();
  });

  it('navigates to page=1 with trimmed search query on submit', async () => {
    const { user, input, button, getLocation } = renderSearchBar('', '/characters?page=4');

    await user.type(input, '  Rick Sanchez  ');
    await user.click(button);

    expect(getLocation()).toBe('/characters?page=1&search=Rick+Sanchez');
  });

  it('submits on Enter key press', async () => {
    const { user, input, getLocation } = renderSearchBar('', '/characters?page=2');

    await user.type(input, 'Summer{Enter}');

    expect(getLocation()).toBe('/characters?page=1&search=Summer');
  });

  it('omits search param when input is empty or whitespace only', async () => {
    const { user, input, button, getLocation } = renderSearchBar(
      'Rick',
      '/characters?page=2&search=Rick',
    );

    await user.clear(input);
    await user.type(input, '   ');
    await user.click(button);

    expect(getLocation()).toBe('/characters?page=1');
  });
});
