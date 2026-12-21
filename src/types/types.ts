type Status = 'Alive' | 'Dead' | 'unknown';

interface CharacterLocation {
  name: string;
  url: string;
}

interface ResponseInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface Character {
  id: number;
  name: string;
  status: Status;
  species: string;
  type: string;
  gender: string;
  origin: CharacterLocation;
  location: CharacterLocation;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface CharacterResponse {
  info: ResponseInfo;
  results: Character[];
}
