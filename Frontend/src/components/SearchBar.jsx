import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce.js';

/**
 * Debounced search input wired to backend `/search?name=` endpoints.
 * `onSearch(term)` fires after the user pauses typing.
 */
export function SearchBar({ placeholder = 'Search…', onSearch, delay = 400, initial = '' }) {
  const [term, setTerm] = useState(initial);
  const debounced = useDebounce(term, delay);

  useEffect(() => {
    onSearch(debounced.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <div className="input-icon" style={{ width: '100%' }}>
      <span className="icon">
        <Search size={16} />
      </span>
      <input
        className="input"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {term ? (
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={() => setTerm('')}
          aria-label="Clear search"
          style={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)' }}
        >
          <X size={14} />
        </button>
      ) : null}
    </div>
  );
}
