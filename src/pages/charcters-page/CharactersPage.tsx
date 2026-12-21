import { Outlet, useLoaderData, useLocation, useMatch, useNavigation } from 'react-router';
import { CharactersList } from '../../components/characters-list/CharactersList';
import { Pagination } from '../../components/pagination/Pagination';
import { SearchBar } from '../../components/search-bar/SearchBar';
import type { charactersLoader } from '../../router/loaders';
import './CharactersPage.css';

export function CharactersPage() {
  const { data, page, search } = useLoaderData<typeof charactersLoader>();
  const location = useLocation();
  const navigation = useNavigation();
  const detailMatch = useMatch('/characters/:id');
  const nextLocation = navigation.location;
  const isLoading = navigation.state === 'loading' && nextLocation !== undefined;
  const isListLoading = isLoading && nextLocation.pathname === '/characters';
  const isDetailLoading =
    isLoading &&
    nextLocation.pathname.startsWith('/characters/') &&
    nextLocation.pathname !== location.pathname;
  const hasDetail = detailMatch !== null || isDetailLoading;

  return (
    <div className="characters-page">
      <div className="characters-toolbar">
        <h1 className="characters-title">Character Catalog</h1>
        <SearchBar key={search} initialValue={search} />
      </div>
      {isListLoading ? <output className="characters-loading">Loading…</output> : null}
      <div className={`characters-content${hasDetail ? ' has-detail' : ''}`}>
        <CharactersList characters={data.results} />
        {hasDetail ? (
          <div className="characters-detail-slot">
            {isDetailLoading ? (
              <output className="characters-loading">Loading character…</output>
            ) : null}
            <Outlet />
          </div>
        ) : null}
      </div>
      <Pagination page={page} totalPages={data.info.pages} />
    </div>
  );
}
