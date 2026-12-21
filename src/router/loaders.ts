import { redirect, type LoaderFunctionArgs } from 'react-router';
import { getCharacter, getCharacters } from '../api/characters-api';
import { isApiError } from '../api/api-guards';
import type { Character, CharacterResponse } from '../types/types';

export interface CharactersLoaderData {
  data: CharacterResponse;
  page: number;
  search: string;
}

function parsePositiveInt(raw: string | null): number | null {
  if (!raw || !/^[1-9]\d*$/u.test(raw)) {
    return null;
  }

  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function buildNormalizedSearch(source: URLSearchParams, page: number, search: string): string {
  const normalized = new URLSearchParams(source);
  normalized.set('page', String(page));
  if (search) {
    normalized.set('search', search);
  } else {
    normalized.delete('search');
  }
  return `?${normalized.toString()}`;
}

export async function charactersLoader({
  request,
}: LoaderFunctionArgs): Promise<CharactersLoaderData> {
  const url = new URL(request.url);
  const parsedPage = parsePositiveInt(url.searchParams.get('page'));
  const page = parsedPage ?? 1;
  const search = (url.searchParams.get('search') ?? '').trim();
  const normalizedSearch = buildNormalizedSearch(url.searchParams, page, search);

  if (url.search !== normalizedSearch) {
    throw redirect(`${url.pathname}${normalizedSearch}`);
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
      if (page > 1) {
        throw redirect(`${url.pathname}${buildNormalizedSearch(url.searchParams, 1, search)}`);
      }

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

export async function characterLoader({ params, request }: LoaderFunctionArgs): Promise<Character> {
  const id = parsePositiveInt(params.id ?? null);
  if (id === null) {
    throw new Response('Not Found', { status: 404 });
  }

  try {
    return await getCharacter(id, request.signal);
  } catch (error) {
    if (isApiError(error) && error.status === 404) {
      throw new Response('Not Found', { status: 404 });
    }

    throw error;
  }
}
