import type { Character } from '../../types/types';
import { CharacterCard } from '../character-card/CharacterCard';
import './CharactersList.css';

interface CharactersListProps {
  characters: readonly Character[];
}

export function CharactersList({ characters }: CharactersListProps) {
  if (characters.length === 0) {
    return <p className="characters-list__empty">Nothing found.</p>;
  }
  return (
    <div className="characters-list">
      {characters.map((character) => (
        <CharacterCard key={character.id} character={character} />
      ))}
    </div>
  );
}
