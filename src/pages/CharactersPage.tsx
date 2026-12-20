import { Outlet, useLoaderData } from 'react-router';
import { CharactersList } from '../components/characters-list/CharactersList';
import { Pagination } from '../components/pagination/Pagination';
import type { charactersLoader } from '../router/loaders';

export function CharactersPage() {
  const { data, page } = useLoaderData<typeof charactersLoader>();

  return (
    <div>
      <CharactersList characters={data.results} />
      <Pagination page={page} totalPages={data.info.pages} />
      <Outlet />
    </div>
  );
}
