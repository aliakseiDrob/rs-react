import { Outlet, useLoaderData, useLocation } from 'react-router';
import { CharactersList } from '../components/characters-list/CharactersList';
import { Pagination } from '../components/pagination/Pagination';
import type { charactersLoader } from '../router/loaders';

export function CharactersPage() {
  const data = useLoaderData<typeof charactersLoader>();
  const { search } = useLocation();
  const page = Number(new URLSearchParams(search).get('page')) || 1;

  return (
    <div>
      <CharactersList characters={data.results} />
      <Pagination page={page} totalPages={data.info.pages} />
      <Outlet />
    </div>
  );
}
