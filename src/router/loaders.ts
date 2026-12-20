import { redirect } from 'react-router';
import { getCharacters } from '../api/characters-api';
import { isApiError } from '../api/api-guards';
import type { CharacterResponse } from '../types/types';

export interface CharactersLoaderData {
  data: CharacterResponse;
  page: number;
  search: string;
}

function parsePositivePage(raw: string | null): number | null {
  if (!raw || !/^[1-9]\d*$/u.test(raw)) {
    return null;
  }

  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export async function charactersLoader({
  request,
}: {
  request: Request;
}): Promise<CharactersLoaderData> {
  const url = new URL(request.url);
  const page = parsePositivePage(url.searchParams.get('page'));
  const search = url.searchParams.get('search') ?? '';

  if (page === null) {
    const normalized = new URLSearchParams(url.searchParams);
    normalized.set('page', '1');
    throw redirect(`${url.pathname}?${normalized.toString()}`);
  }

  try {
    const data = await getCharacters({
      page,
      name: search || undefined,
      signal: request.signal,
    });
    return { data, page, search };
  } catch (error) {
    if (isApiError(error) && error.status === 404) {
      return {
        data: {
          info: { count: 0, pages: 0, next: null, prev: null },
          results: [],
        },
        page,
        search,
      };
    }

    throw error;
  }
}
