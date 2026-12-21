import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import type { Character } from '../../types/types';
import { CharacterDetails } from './CharacterDetails';

const BASE_API = 'https://rickandmortyapi.com/api';

const mockCharacter: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: {
    name: 'Earth (C-137)',
    url: `${BASE_API}/location/1`,
  },
  location: {
    name: 'Citadel of Ricks',
    url: `${BASE_API}/location/3`,
  },
  image: `${BASE_API}/character/avatar/1.jpeg`,
  episode: [`${BASE_API}/episode/1`],
  url: `${BASE_API}/character/1`,
  created: '2017-11-04T18:48:46.250Z',
};

function LocationDisplay() {
  const location = useLocation();
  return <output data-testid="location">{`${location.pathname}${location.search}`}</output>;
}

function renderCharacterDetails(
  initialEntry = '/characters/1?page=2&search=Rick',
  character: Character = mockCharacter,
) {
  const router = createMemoryRouter(
    [
      {
        path: '/characters/:id',
        loader: () => character,
        element: (
          <>
            <CharacterDetails />
            <LocationDisplay />
          </>
        ),
      },
      {
        path: '/characters',
        element: <LocationDisplay />,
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

describe('CharacterDetails', () => {
  afterEach(cleanup);

  it('renders character heading, image, metadata rows, and status badge', async () => {
    renderCharacterDetails();

    expect(await screen.findByRole('complementary', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Rick Sanchez' })).toBeInTheDocument();

    const image = screen.getByRole('img', { name: 'Rick Sanchez' });
    expect(image).toHaveAttribute('src', mockCharacter.image);
    expect(image).toHaveAttribute('decoding', 'async');

    for (const text of ['Human', 'Male', 'Earth (C-137)', 'Citadel of Ricks']) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }

    const aliveLabels = screen.getAllByText('Alive');
    expect(aliveLabels).toHaveLength(2);
    expect(aliveLabels[1]).toHaveClass('character-detail__status--alive');
  });

  it('preserves current query string on Close details link', async () => {
    const { user, getLocation } = renderCharacterDetails('/characters/1?page=2&search=Rick');
    const closeLink = await screen.findByRole('link', {
      name: 'Close details',
    });

    expect(closeLink).toHaveAttribute('href', '/characters?page=2&search=Rick');
    await user.click(closeLink);
    expect(getLocation()).toBe('/characters?page=2&search=Rick');
  });

  it('falls back to ?page=1 when search string is empty', async () => {
    const { user, getLocation } = renderCharacterDetails('/characters/1', {
      ...mockCharacter,
      status: 'unknown',
    });
    const closeLink = await screen.findByRole('link', {
      name: 'Close details',
    });

    expect(closeLink).toHaveAttribute('href', '/characters?page=1');
    expect(screen.getAllByText('unknown')[1]).toHaveClass('character-detail__status--unknown');
    await user.click(closeLink);
    expect(getLocation()).toBe('/characters?page=1');
  });
});
