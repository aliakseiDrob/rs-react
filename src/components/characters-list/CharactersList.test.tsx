import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import type { Character } from '../../types/types';
import { CharactersList } from './CharactersList';

const BASE_API = 'https://rickandmortyapi.com/api';

const mockCharacters: readonly Character[] = [
  {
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
  },
  {
    id: 2,
    name: 'Morty Smith',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'unknown', url: '' },
    location: {
      name: 'Citadel of Ricks',
      url: `${BASE_API}/location/3`,
    },
    image: `${BASE_API}/character/avatar/2.jpeg`,
    episode: [`${BASE_API}/episode/1`],
    url: `${BASE_API}/character/2`,
    created: '2017-11-04T18:50:21.651Z',
  },
];

function renderCharactersList(
  characters: readonly Character[],
  initialEntry = '/characters?page=1&search=Smith',
) {
  const router = createMemoryRouter(
    [
      {
        path: '*',
        element: <CharactersList characters={characters} />,
      },
    ],
    { initialEntries: [initialEntry] },
  );

  return render(<RouterProvider router={router} />);
}

describe('CharactersList', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders empty state message when characters list is empty', () => {
    const { container } = renderCharactersList([]);
    const emptyMessage = screen.getByText('Nothing found.');

    expect(emptyMessage).toHaveClass('characters-list__empty');
    expect(container.querySelector('.characters-list')).toBeNull();
  });

  it('renders a card link for each character preserving query params', () => {
    const { container } = renderCharactersList(mockCharacters);
    const links = screen.getAllByRole('link');

    expect(container.querySelector('.characters-list')).toBeInTheDocument();
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute('href', '/characters/1?page=1&search=Smith');
    expect(links[1]).toHaveAttribute('href', '/characters/2?page=1&search=Smith');
  });
});
