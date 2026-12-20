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

export async function charactersLoader({
  request,
}: LoaderFunctionArgs): Promise<CharactersLoaderData> {
  const url = new URL(request.url);
  const rawSearch = url.searchParams.get('search');
  const page = parsePositiveInt(url.searchParams.get('page'));
  const search = (rawSearch ?? '').trim();

  const normalized = new URLSearchParams(url.searchParams);
  normalized.set('page', String(page ?? 1));
  if (search) {
    normalized.set('search', search);
  } else {
    normalized.delete('search');
  }

  if (page === null || (rawSearch !== null && rawSearch !== search)) {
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
      if (page > 1) {
        normalized.set('page', '1');
        throw redirect(`${url.pathname}?${normalized.toString()}`);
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
