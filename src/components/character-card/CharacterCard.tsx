import { Link, useLocation, useMatch } from 'react-router';
import './CharacterCard.css';
import { CharacterMetaItem } from './CharacterMetaItem';
import type { Character } from '../../types/types';

export function CharacterCard({ character }: { character: Character }) {
  const { search } = useLocation();
  const match = useMatch('/characters/:id');
  const isActive = match?.params.id === String(character.id);
  const statusKey = character.status.toLowerCase();

  return (
    <article className={`character-card${isActive ? ' is-active' : ''}`}>
      <Link to={`/characters/${character.id}${search}`} className="character-card__link">
        <div className="character-card__media">
          <img
            src={character.image}
            alt={character.name}
            className="character-card__image"
            loading="lazy"
            decoding="async"
          />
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
