import { act, cleanup, render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import type { Character, CharacterResponse } from '../../types/types';
import { CharactersPage } from './CharactersPage';

const BASE_API = 'https://rickandmortyapi.com/api';

const mockCharacters: Character[] = [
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
];

const mockResponse: CharacterResponse = {
  info: {
    count: 826,
    pages: 42,
    next: `${BASE_API}/character?page=2`,
    prev: null,
  },
  results: mockCharacters,
};

interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
}

function createDeferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

interface LoaderData {
  data: CharacterResponse;
  page: number;
  search: string;
}

interface RenderOptions {
  initialEntry?: string;
  search?: string;
  page?: number;
  listLoader?: () => Promise<LoaderData>;
  detailLoader?: () => Promise<string>;
}

function renderCharactersPage({
  initialEntry = '/characters?page=1',
  search = '',
  page = 1,
  listLoader = () => Promise.resolve({ data: mockResponse, page, search }),
  detailLoader = () => Promise.resolve('Detail panel content'),
}: RenderOptions = {}) {
  const router = createMemoryRouter(
    [
      {
        path: '/characters',
        loader: listLoader,
        element: <CharactersPage />,
        children: [
          {
            path: ':id',
            loader: detailLoader,
            element: <aside aria-label="Character details">Detail panel content</aside>,
          },
        ],
      },
    ],
    { initialEntries: [initialEntry] },
  );

  const rendered = render(<RouterProvider router={router} />);

  return {
    ...rendered,
    router,
    user: userEvent.setup(),
  };
}

describe('CharactersPage layout', () => {
  afterEach(cleanup);

  it('renders heading, search input with loader search value, list, and no detail slot when closed', async () => {
    const { container } = renderCharactersPage({
      initialEntry: '/characters?page=2&search=Rick',
      page: 2,
      search: 'Rick',
    });

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Character Catalog',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: /search characters/iu })).toHaveValue('Rick');
    expect(screen.getByRole('link', { name: /rick sanchez/iu })).toBeInTheDocument();
    expect(container.querySelector('.characters-content')).not.toHaveClass('has-detail');
    expect(container.querySelector('.characters-detail-slot')).toBeNull();
  });

  it('renders detail slot and Outlet when a character route is active', async () => {
    const { container } = renderCharactersPage({
      initialEntry: '/characters/1?page=1',
    });

    expect(
      await screen.findByRole('complementary', { name: 'Character details' }),
    ).toBeInTheDocument();
    expect(container.querySelector('.characters-content')).toHaveClass('has-detail');
    expect(container.querySelector('.characters-detail-slot')).toBeInTheDocument();
  });
});

describe('CharactersPage list loading', () => {
  afterEach(cleanup);

  it('shows list loading indicator while navigating to /characters', async () => {
    const pendingList = createDeferred<LoaderData>();
    let calls = 0;
    const { router } = renderCharactersPage({
      listLoader: () => {
        calls += 1;
        return calls === 1
          ? Promise.resolve({ data: mockResponse, page: 1, search: '' })
          : pendingList.promise;
      },
    });

    await screen.findByRole('heading', { level: 1, name: 'Character Catalog' });

    let navPromise!: Promise<void>;
    await act(async () => {
      navPromise = router.navigate('/characters?page=2');
      await Promise.resolve();
    });

    const loadingIndicator = await screen.findByText('Loading…');

    await act(async () => {
      pendingList.resolve({ data: mockResponse, page: 2, search: '' });
      await navPromise;
    });

    if (document.body.contains(loadingIndicator)) {
      await waitForElementToBeRemoved(loadingIndicator);
    }

    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
  });
});

describe('CharactersPage detail loading', () => {
  afterEach(cleanup);

  it('shows detail loading indicator and opens detail slot while loading /characters/:id', async () => {
    const pendingDetail = createDeferred<string>();
    const { container, user } = renderCharactersPage({
      detailLoader: () => pendingDetail.promise,
    });

    const cardLink = await screen.findByRole('link', {
      name: /rick sanchez/iu,
    });
    await user.click(cardLink);

    expect(await screen.findByText('Loading character…')).toBeInTheDocument();
    expect(container.querySelector('.characters-content')).toHaveClass('has-detail');

    await act(async () => {
      pendingDetail.resolve('Detail panel content');
      await Promise.resolve();
    });

    expect(
      await screen.findByRole('complementary', { name: 'Character details' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Loading character…')).not.toBeInTheDocument();
  });
});
