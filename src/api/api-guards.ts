import type { Character, CharacterResponse } from '../types/types';
import { API_ERROR_NAME } from './errors/constants';
import type { ApiError } from './errors/createApiError';

export function isCharacterResponse(value: unknown): value is CharacterResponse {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isResponseInfo(value.info) && Array.isArray(value.results) && value.results.every(isCharacter)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStringOrNull(value: unknown): value is string | null {
  return typeof value === 'string' || value === null;
}

function isCharacterLocation(value: unknown): boolean {
  return isRecord(value) && typeof value.name === 'string' && typeof value.url === 'string';
}

function isStatus(value: unknown): boolean {
  return value === 'Alive' || value === 'Dead' || value === 'unknown';
}

export function isCharacter(value: unknown): value is Character {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    isStatus(value.status) &&
    typeof value.species === 'string' &&
    typeof value.type === 'string' &&
    typeof value.gender === 'string' &&
    isCharacterLocation(value.origin) &&
    isCharacterLocation(value.location) &&
    typeof value.image === 'string' &&
    Array.isArray(value.episode) &&
    value.episode.every((item) => typeof item === 'string') &&
    typeof value.url === 'string' &&
    typeof value.created === 'string'
  );
}

function isResponseInfo(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.count === 'number' &&
    typeof value.pages === 'number' &&
    isStringOrNull(value.next) &&
    isStringOrNull(value.prev)
  );
}

export function isApiError(error: unknown): error is ApiError {
  return (
    error instanceof Error &&
    error.name === API_ERROR_NAME &&
    'status' in error &&
    typeof error.status === 'number'
  );
}
