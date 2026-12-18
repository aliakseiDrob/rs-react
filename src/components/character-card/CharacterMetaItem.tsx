interface MetaItemProps {
  label: string;
  value: string;
  className?: string;
  valueClassName?: string;
}

export function CharacterMetaItem({
  label,
  value,
  className = '',
  valueClassName = '',
}: MetaItemProps) {
  return (
    <li className={`character-card__item ${className}`.trim()}>
      <span className="character-card__label">{label}</span>
      <span className={`character-card__value ${valueClassName}`.trim()}>{value}</span>
    </li>
  );
}
