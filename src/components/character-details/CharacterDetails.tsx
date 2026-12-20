import { useEffect } from 'react';
import { Link, useLoaderData, useLocation } from 'react-router';
import type { characterLoader } from '../../router/loaders';
import './CharacterDetails.css';

interface DetailRowProps {
  label: string;
  value: string;
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <li className="character-detail__row">
      <span className="character-detail__label">{label}</span>
      <span className="character-detail__value">{value}</span>
    </li>
  );
}

export function CharacterDetails() {
  const character = useLoaderData<typeof characterLoader>();
  const { search } = useLocation();
  const statusKey = character.status.toLowerCase();

  useEffect(() => {
    if (character.id > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [character.id]);

  return (
    <aside className="character-detail" aria-label={character.name}>
      <div className="character-detail__header">
        <h2 className="character-detail__title">{character.name}</h2>
        <Link
          to={`/characters${search || '?page=1'}`}
          className="character-detail__close"
          aria-label="Close details"
        >
          ×
        </Link>
      </div>

      <img
        src={character.image}
        alt={character.name}
        className="character-detail__image"
        decoding="async"
      />

      <ul className="character-detail__meta">
        <DetailRow label="Status" value={character.status} />
        <DetailRow label="Species" value={character.species} />
        <DetailRow label="Gender" value={character.gender} />
        <DetailRow label="Origin" value={character.origin.name} />
        <DetailRow label="Location" value={character.location.name} />
      </ul>

      <span className={`character-detail__status character-detail__status--${statusKey}`}>
        {character.status}
      </span>
    </aside>
  );
}
