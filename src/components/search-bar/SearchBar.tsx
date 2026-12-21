import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import './SearchBar.css';

export interface SearchBarProps {
  initialValue: string;
}

function buildSearchHref(rawQuery: string): string {
  const params = new URLSearchParams({ page: '1' });
  const trimmed = rawQuery.trim();

  if (trimmed) {
    params.set('search', trimmed);
  }

  return `/characters?${params.toString()}`;
}

export function SearchBar({ initialValue }: SearchBarProps) {
  const [value, setValue] = useState(initialValue);
  const navigate = useNavigate();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(buildSearchHref(value));
  }

  return (
    <search>
      <form className="search-bar" onSubmit={handleSubmit}>
        <label className="search-bar__label" htmlFor="character-search">
          Search characters
        </label>
        <input
          id="character-search"
          type="search"
          className="search-bar__input"
          placeholder="Search by name (e.g. Rick)"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <button type="submit" className="search-bar__btn--primary">
          Search
        </button>
      </form>
    </search>
  );
}
