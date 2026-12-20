import { Outlet, useLoaderData, useNavigation } from 'react-router';
import { CharactersList } from '../components/characters-list/CharactersList';
import { Pagination } from '../components/pagination/Pagination';
import type { charactersLoader } from '../router/loaders';
import { SearchBar } from '../components/search-bar/SearchBar';

export function CharactersPage() {
  const { data, page, search } = useLoaderData<typeof charactersLoader>();
  const navigation = useNavigation();
  const isListLoading =
    navigation.state === 'loading' && navigation.location?.pathname === '/characters';

  return (
    <div>
      <h1>Character Catalog</h1>
      <SearchBar key={search} initialValue={search} />
      {isListLoading ? <output>Loading…</output> : null}
      <CharactersList characters={data.results} />
      <Pagination page={page} totalPages={data.info.pages} />
      <Outlet />
    </div>
  );
}
