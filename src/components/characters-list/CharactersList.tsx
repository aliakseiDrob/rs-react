import { CharacterCard } from '../character-card/CharacterCard';
import './CharactersList.css';
import { data } from '../../data/test-data';

export function CharactersList() {
  return (
    <div className="characters-list">
      {data.map((item) => (
        <CharacterCard key={item.id} character={item} />
      ))}
    </div>
  );
}
