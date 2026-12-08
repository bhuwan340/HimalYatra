import { useCallback, useEffect, useState } from 'react';
import { Landmark } from 'lucide-react';
import { placeService } from '../../services/placeService.js';
import { EntityCard } from '../../components/EntityCard.jsx';
import { SearchBar } from '../../components/SearchBar.jsx';
import { FilterSelect, toOptions } from '../../components/FilterSelect.jsx';
import { Pagination } from '../../components/ui/table.jsx';
import { PageHeader, SkeletonCards, EmptyState, ErrorState } from '../../components/ui/feedback.jsx';
import { NEPAL_CITIES, PLACE_CATEGORIES, PAGE_SIZES } from '../../utils/constants.js';
import { usePage } from '../../hooks/usePage.js';

/** Places — search by name + filter by city / category (backend endpoints are single-criteria). */
export default function Places() {
  const { limit, offset, page, hasMore, setHasMore, next, prev, changeLimit, reset } = usePage(9);
  const [term, setTerm] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [places, setPlaces] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPage = useCallback(
    async (searchTerm, c, cat, l, o) => {
      setLoading(true);
      setError(null);
      try {
        // Backend v2: combined filters + sorting + real `total` server-side.
        const rows = await placeService.list({
          name: searchTerm || undefined,
          city: c || undefined,
          category: cat || undefined,
          limit: l,
          offset: o,
        });
        setPlaces(rows);
        setHasMore(rows.total != null ? o + rows.length < rows.total : rows.length === l);
      } catch (err) {
        setError(err?.message || 'Failed to load places');
        setPlaces([]);
      } finally {
        setLoading(false);
      }
    },
    [setHasMore]
  );

  useEffect(() => {
    fetchPage(term, city, category, limit, offset);
  }, [term, city, category, limit, offset, fetchPage]);

  const applyFilter = (setter) => (value) => {
    setter(value);
    reset();
  };

  return (
    <div className="container section-pad fade-in">
      <PageHeader
        title="Tourist places"
        subtitle="Heritage, nature and adventure across Nepal"
        actions={
          <div className="flex items-center gap-1">
            <Landmark size={18} style={{ color: 'var(--green-700)' }} />
            <span className="text-muted text-small">{places ? `${places.length} shown` : '…'}</span>
          </div>
        }
      />

      <div className="filters-bar">
        <div className="field wide">
          <label>Search by name</label>
          <SearchBar placeholder="Search places…" onSearch={applyFilter(setTerm)} initial={term} />
        </div>
        <FilterSelect label="City" value={city} onChange={applyFilter(setCity)} options={toOptions(NEPAL_CITIES)} />
        <FilterSelect label="Category" value={category} onChange={applyFilter(setCategory)} options={toOptions(PLACE_CATEGORIES)} />
        <div className="field">
          <label>Page size</label>
          <select className="select" value={limit} onChange={(e) => changeLimit(Number(e.target.value))} style={{ minWidth: 90 }}>
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {error ? <ErrorState message={error} onRetry={() => fetchPage(term, city, category, limit, offset)} /> : null}
      {!places && !error ? <SkeletonCards count={6} /> : null}
      {places && places.length === 0 && !error ? (
        <EmptyState title="No places found" message="Try a different name, city or category." />
      ) : null}
      {places && places.length > 0 ? (
        <>
          <div className="grid-cards">
            {places.map((p) => (
              <EntityCard key={p.place_id} entity={p} kind="place" to={`/places/${p.place_id}`} />
            ))}
          </div>
          <Pagination page={page} hasMore={hasMore && !loading} onPrev={prev} onNext={() => next(places.length)} info={`Page ${page}`} />
        </>
      ) : null}
    </div>
  );
}
