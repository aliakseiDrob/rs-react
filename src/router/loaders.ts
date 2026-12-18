import { getCharacters } from '../api/characters-api';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function charactersLoader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const pageParam = Number(url.searchParams.get('page') ?? '1');
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const search = url.searchParams.get('search') ?? undefined;

  try {
    return await getCharacters({
      page,
      name: search,
      signal: request.signal,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return {
        info: { count: 0, pages: 0, next: null, prev: null },
        results: [],
      };
    }

    throw error;
  }
}
