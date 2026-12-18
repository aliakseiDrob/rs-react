import { Outlet, useLoaderData } from 'react-router';
import { CharactersList } from '../components/characters-list/CharactersList';
import type { charactersLoader } from '../router/loaders';

export function CharactersPage() {
  const data = useLoaderData<typeof charactersLoader>();
  return (
    <div>
      <CharactersList characters={data.results} />
      <Outlet />
    </div>
  );
}
