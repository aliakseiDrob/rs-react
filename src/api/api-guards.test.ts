import { describe, expect, it } from 'vitest';
import type { Character, CharacterResponse } from '../types/types';
import { isApiError, isCharacter, isCharacterResponse } from './api-guards';
import { API_ERROR_NAME } from './errors/constants';

const BASE_API = 'https://rickandmortyapi.com/api';

const validCharacter: Character = {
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

const validResponse: CharacterResponse = {
  info: {
    count: 826,
    pages: 42,
    next: `${BASE_API}/character?page=2`,
    prev: null,
  },
  results: [validCharacter],
};

function makeApiError(status: unknown = 404, name: string = API_ERROR_NAME): Error {
  const err = new Error('Request failed') as Error & { status?: unknown };
  err.name = name;
  err.status = status;
  return err;
}

describe('isCharacter', () => {
  it('returns true for valid characters across all allowed statuses', () => {
    expect(isCharacter(validCharacter)).toBe(true);
    expect(isCharacter({ ...validCharacter, status: 'Dead' })).toBe(true);
    expect(isCharacter({ ...validCharacter, status: 'unknown' })).toBe(true);
    expect(isCharacter({ ...validCharacter, episode: [] })).toBe(true);
  });

  it('returns false for non-object values and null', () => {
    const missingValue: unknown = void 0;
    expect(isCharacter(null)).toBe(false);
    expect(isCharacter(missingValue)).toBe(false);
    expect(isCharacter('Rick')).toBe(false);
    expect(isCharacter(42)).toBe(false);
  });

  const { created: _created, ...withoutCreated } = validCharacter;

  it.each([
    ['invalid id', { ...validCharacter, id: '1' }],
    ['invalid status', { ...validCharacter, status: 'Missing' }],
    ['invalid origin', { ...validCharacter, origin: null }],
    ['invalid location url', { ...validCharacter, location: { name: 'Earth', url: 123 } }],
    ['non-array episode', { ...validCharacter, episode: 'ep1' }],
    ['non-string episode item', { ...validCharacter, episode: [1] }],
    ['missing created', withoutCreated],
  ])('returns false when %s', (_label, invalid) => {
    expect(isCharacter(invalid)).toBe(false);
  });
});

describe('isCharacterResponse', () => {
  it('returns true for a valid response with string or null pagination links', () => {
    expect(isCharacterResponse(validResponse)).toBe(true);
    expect(
      isCharacterResponse({
        info: {
          count: 0,
          pages: 0,
          next: null,
          prev: `${BASE_API}/character?page=1`,
        },
        results: [],
      }),
    ).toBe(true);
  });

  it('returns false for non-object values', () => {
    expect(isCharacterResponse(null)).toBe(false);
    expect(isCharacterResponse([])).toBe(false);
  });

  const { next: _next, ...infoWithoutNext } = validResponse.info;

  it.each([
    ['missing info', { results: [validCharacter] }],
    ['non-number pages', { ...validResponse, info: { ...validResponse.info, pages: '42' } }],
    ['missing next', { ...validResponse, info: infoWithoutNext }],
    ['non-array results', { ...validResponse, results: {} }],
    ['invalid item in results', { ...validResponse, results: [validCharacter, { id: 'bad' }] }],
  ])('returns false when %s', (_label, invalid) => {
    expect(isCharacterResponse(invalid)).toBe(false);
  });
});

describe('isApiError', () => {
  it('returns true for an Error with API_ERROR_NAME and numeric status', () => {
    expect(isApiError(makeApiError(404))).toBe(true);
    expect(isApiError(makeApiError(500))).toBe(true);
  });

  it('returns false for plain objects, standard errors, or invalid status', () => {
    expect(isApiError(null)).toBe(false);
    expect(isApiError({ name: API_ERROR_NAME, message: 'fail', status: 404 })).toBe(false);
    expect(isApiError(makeApiError(404, 'Error'))).toBe(false);
    expect(isApiError(makeApiError('404'))).toBe(false);
    expect(isApiError(new Error('Plain error'))).toBe(false);
  });
});
