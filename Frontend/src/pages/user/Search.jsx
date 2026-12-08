import { useEffect, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { hotelService } from '../../services/hotelService.js';
import { placeService } from '../../services/placeService.js';
import { busStopService } from '../../services/busStopService.js';
import { EntityCard } from '../../components/EntityCard.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { PageHeader, EmptyState, ErrorState, SkeletonCards } from '../../components/ui/feedback.jsx';

/**
 * Unified search across hotels, places and bus stops.
 * Each entity is searched by its name via its dedicated `/search?name=` endpoint.
 */
export default function SearchPage() {
  const [term, setTerm] = useState('');
  const debounced = useDebounce(term, 450);
  const [hotels, setHotels] = useState(null);
  const [places, setPlaces] = useState(null);
  const [stops, setStops] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = debounced.trim();
    if (!q) {
      setHotels(null);
      setPlaces(null);
      setStops(null);
      setError(null);
      return;
    }
    let cancelled = false;
    (async () => {
      setError(null);
      setHotels([]);
      setPlaces([]);
      setStops([]);
      try {
        const [h, p, b] = await Promise.all([
          hotelService.searchByName(q, 6, 0),
          placeService.searchByName(q, 6, 0),
          busStopService.searchByName(q, 6, 0),
        ]);
        if (!cancelled) {
          setHotels(h);
          setPlaces(p);
          setStops(b);
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Search failed');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  const searching = debounced.trim().length > 0 && (hotels === null || places === null || stops === null);
  const total = (hotels?.length || 0) + (places?.length || 0) + (stops?.length || 0);

  return (
    <div className="container section-pad fade-in">
      <PageHeader title="Search Nepal" subtitle="Find hotels, places and bus stops by name" />

      <div className="filters-bar" style={{ maxWidth: 640, margin: '0 auto 28px' }}>
        <div className="field wide">
          <label>Search</label>
          <div className="input-icon">
            <span className="icon"><SearchIcon size={16} /></span>
            <input
              className="input"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="e.g. Boudhanath, Thamel, Pokhara…"
              autoFocus
            />
          </div>
        </div>
      </div>

      {!debounced.trim() ? (
        <EmptyState
          title="Type to search"
          message="Search across hotels, tourist places and bus stops by name."
        />
      ) : error ? (
        <ErrorState message={error} />
      ) : searching ? (
        <SkeletonCards count={6} />
      ) : (
        <div className="fade-in">
          <p className="text-muted text-small mb-3">{total} result{total === 1 ? '' : 's'} for “{debounced.trim()}”</p>

          <h3>Hotels <span className="badge badge-green">{hotels.length}</span></h3>
          {hotels.length ? (
            <div className="grid-cards mb-3">
              {hotels.map((h) => (
                <EntityCard key={h.hotel_id} entity={h} kind="hotel" to={`/hotels/${h.hotel_id}`} />
              ))}
            </div>
          ) : (
            <p className="text-muted text-small mb-3">No hotels match.</p>
          )}

          <h3>Places <span className="badge badge-green">{places.length}</span></h3>
          {places.length ? (
            <div className="grid-cards mb-3">
              {places.map((p) => (
                <EntityCard key={p.place_id} entity={p} kind="place" to={`/places/${p.place_id}`} />
              ))}
            </div>
          ) : (
            <p className="text-muted text-small mb-3">No places match.</p>
          )}

          <h3>Bus stops <span className="badge badge-green">{stops.length}</span></h3>
          {stops.length ? (
            <div className="grid-cards mb-3">
              {stops.map((b) => (
                <EntityCard key={b.bus_stop_id} entity={b} kind="bus" to="#" />
              ))}
            </div>
          ) : (
            <p className="text-muted text-small mb-3">No bus stops match.</p>
          )}
        </div>
      )}
    </div>
  );
}
