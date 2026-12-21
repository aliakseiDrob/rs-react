import type { Page } from '@playwright/test';

const API_ORIGIN = 'https://rickandmortyapi.com';
const API_PREFIX = `${API_ORIGIN}/api`;

const rick = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: `${API_PREFIX}/location/1` },
  location: { name: 'Citadel of Ricks', url: `${API_PREFIX}/location/3` },
  image: `${API_PREFIX}/character/avatar/1.jpeg`,
  episode: [`${API_PREFIX}/episode/1`],
  url: `${API_PREFIX}/character/1`,
  created: '2017-11-04T18:48:46.250Z',
};

const aquaMorty = {
  id: 21,
  name: 'Aqua Morty',
  status: 'unknown',
  species: 'Humanoid',
  type: 'Fish-Person',
  gender: 'Male',
  origin: { name: 'unknown', url: '' },
  location: { name: 'Citadel of Ricks', url: `${API_PREFIX}/location/3` },
  image: `${API_PREFIX}/character/avatar/21.jpeg`,
  episode: [`${API_PREFIX}/episode/10`],
  url: `${API_PREFIX}/character/21`,
  created: '2017-11-04T22:39:48.055Z',
};

const charactersById = new Map([
  [1, rick],
  [21, aquaMorty],
]);

function escapeRegExp(value: string): string {
  return value.replaceAll(/[.*+?^${}()|[\]\\]/gu, '\\$&');
}

function resolveMockResponse(url: URL): { status: number; json: unknown } {
  const idMatch = /\/character\/(\d+)$/u.exec(url.pathname);
  if (idMatch) {
    const found = charactersById.get(Number(idMatch[1]));
    return found
      ? { status: 200, json: found }
      : { status: 404, json: { error: 'Character not found' } };
  }

  const pageParam = Number(url.searchParams.get('page') ?? '1');
  const name = (url.searchParams.get('name') ?? '').toLowerCase();

  if (name === 'missing' || pageParam > 2) {
    return { status: 404, json: { error: 'There is nothing here' } };
  }

  if (name === 'rick') {
    return {
      status: 200,
      json: {
        info: { count: 1, pages: 1, next: null, prev: null },
        results: [rick],
      },
    };
  }

  return {
    status: 200,
    json: {
      info: {
        count: 40,
        pages: 2,
        next: pageParam === 1 ? `${API_PREFIX}/character?page=2` : null,
        prev: pageParam === 2 ? `${API_PREFIX}/character?page=1` : null,
      },
      results: pageParam === 2 ? [aquaMorty] : [rick],
    },
  };
}

export async function mockCharactersApi(page: Page) {
  await page.route(`${API_PREFIX}/character**`, async (route) => {
    const url = new URL(route.request().url());
    await route.fulfill(resolveMockResponse(url));
  });
}

export async function submitSearch(page: Page, query: string) {
  const input = page.getByRole('searchbox', { name: 'Search characters' });
  await input.fill(query);
  await page.getByRole('button', { name: 'Search' }).click();
}

export async function openCharacter(page: Page, name: string) {
  await page
    .getByRole('link', { name: new RegExp(escapeRegExp(name), 'u') })
    .first()
    .click();
}
