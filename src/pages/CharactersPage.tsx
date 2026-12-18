import { Outlet } from 'react-router';
import { CharactersList } from '../components/characters-list/CharactersList';

export function CharactersPage() {
  return (
    <div>
      <CharactersList />
      <Outlet />
    </div>
  );
}
