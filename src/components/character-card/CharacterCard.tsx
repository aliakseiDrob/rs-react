import { Link } from 'react-router';
import './CharacterCard.css';
import { CharacterMetaItem } from './CharacterMetaItem';

export interface CharacterLocation {
  name: string;
  url: string;
}

export interface Character {
  id: number;
  name: string;
  status: string;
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

export interface CharacterCardProps {
  character: Character;
}

export function CharacterCard({ character }: CharacterCardProps) {
  const isActive = character.status;
  const statusKey = character.status.toLowerCase();

  return (
    <article className={`character-card${isActive ? ' is-active' : ''}`}>
      <Link to={`/characters/${character.id}`} className="character-card__link">
        <div className="character-card__media">
          <img src={character.image} alt={character.name} className="character-card__image" />
          <span className={`character-card__badge character-card__badge--${statusKey}`}>
            <span className="character-card__dot" aria-hidden="true" />
            {character.status}
          </span>
        </div>

        <div className="character-card__body">
          <h2 className="character-card__title">{character.name}</h2>
          <ul className="character-card__meta">
            <CharacterMetaItem
              label="Species"
              value={character.species}
              valueClassName="character-card__value--accent"
            />
            <CharacterMetaItem label="Gender" value={character.gender} />
            <CharacterMetaItem
              label="Location"
              value={character.location.name}
              className="character-card__item--wide"
            />
          </ul>
        </div>
      </Link>
    </article>
  );
}
