import { Star } from 'lucide-react';

/** Static star rating display (0–5, supports halves rendered as full). */
export function Stars({ rating, size = 14, showValue = false }) {
  const r = Number(rating) || 0;
  const full = Math.round(r);
  return (
    <span className="stars" aria-label={`Rated ${r} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          fill={i <= full ? 'var(--marigold)' : 'transparent'}
          stroke={i <= full ? 'var(--marigold)' : 'var(--line-strong)'}
        />
      ))}
      {showValue ? <span className="num">{Number(r).toFixed(1)}</span> : null}
    </span>
  );
}

/** Interactive star picker for review forms (rating 1–5 required by backend). */
export function RatingPicker({ value, onChange, size = 28 }) {
  return (
    <div className="rating-picker" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          className={i <= (value || 0) ? 'on' : ''}
          onClick={() => onChange(i)}
          aria-label={`${i} star${i > 1 ? 's' : ''}`}
        >
          <Star size={size} fill="currentColor" stroke="none" />
        </button>
      ))}
    </div>
  );
}
