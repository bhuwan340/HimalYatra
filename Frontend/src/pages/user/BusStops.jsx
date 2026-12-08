import { useCallback, useEffect, useState } from 'react';
import { Bus } from 'lucide-react';
import { busStopService } from '../../services/busStopService.js';
import { EntityCard } from '../../components/EntityCard.jsx';
import { SearchBar } from '../../components/SearchBar.jsx';
import { FilterSelect, toOptions } from '../../components/FilterSelect.jsx';
import { Pagination } from '../../components/ui/table.jsx';
import { PageHeader, SkeletonCards, EmptyState, ErrorState } from '../../components/ui/feedback.jsx';
import { NEPAL_CITIES, PAGE_SIZES } from '../../utils/constants.js';
import { usePage } from '../../hooks/usePage.js';

/** Bus stops — search by name + filter by city. Destinations shown as chips. */
export default function BusStops() {
  const { limit, offset, page, hasMore, setHasMore, next, prev, changeLimit, reset } = usePage(9);
  const [term, setTerm] = useState('');
  const [city, setCity] = useState('');
  const [stops, setStops] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPage = useCallback(
    async (searchTerm, c, l, o) => {
      setLoading(true);
      setError(null);
      try {
        // Backend v2: combined filters + sorting + real `total` server-side.
        const rows = await busStopService.list({
          name: searchTerm || undefined,
          city: c || undefined,
          limit: l,
          offset: o,
        });
        setStops(rows);
        setHasMore(rows.total != null ? o + rows.length < rows.total : rows.length === l);
      } catch (err) {
        setError(err?.message || 'Failed to load bus stops');
        setStops([]);
      } finally {
        setLoading(false);
      }
    },
    [setHasMore]
  );

  useEffect(() => {
    fetchPage(term, city, limit, offset);
  }, [term, city, limit, offset, fetchPage]);

  const applyFilter = (setter) => (value) => {
    setter(value);
    reset();
  };

  return (
    <div className="container section-pad fade-in">
      <PageHeader
        title="Bus stops"
        subtitle="Tourist bus stops with their destination routes across Nepal"
        actions={
          <div className="flex items-center gap-1">
            <Bus size={18} style={{ color: 'var(--green-700)' }} />
            <span className="text-muted text-small">{stops ? `${stops.length} shown` : '…'}</span>
          </div>
        }
      />

      <div className="filters-bar">
        <div className="field wide">
          <label>Search by name</label>
          <SearchBar placeholder="Search bus stops…" onSearch={applyFilter(setTerm)} initial={term} />
        </div>
        <FilterSelect label="City" value={city} onChange={applyFilter(setCity)} options={toOptions(NEPAL_CITIES)} />
        <div className="field">
          <label>Page size</label>
          <select className="select" value={limit} onChange={(e) => changeLimit(Number(e.target.value))} style={{ minWidth: 90 }}>
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {error ? <ErrorState message={error} onRetry={() => fetchPage(term, city, limit, offset)} /> : null}
      {!stops && !error ? <SkeletonCards count={6} /> : null}
      {stops && stops.length === 0 && !error ? (
        <EmptyState title="No bus stops found" message="Try a different name or city." />
      ) : null}
      {stops && stops.length > 0 ? (
        <>
          <div className="grid-cards">
            {stops.map((b) => (
              <EntityCard
                key={b.bus_stop_id}
                entity={b}
                kind="bus"
                to="#"
                footer={
                  b.destinations?.length ? (
                    <div className="flex wrap gap-1" style={{ maxHeight: 54, overflow: 'hidden' }}>
                      {b.destinations.slice(0, 6).map((d) => (
                        <span key={d.destination_id || d.destination_name} className="chip" style={{ fontSize: 11, padding: '2px 9px' }}>
                          {d.destination_name}
                        </span>
                      ))}
                      {b.destinations.length > 6 ? <span className="chip" style={{ fontSize: 11, padding: '2px 9px' }}>+{b.destinations.length - 6}</span> : null}
                    </div>
                  ) : (
                    <span className="text-small text-muted">No destinations listed</span>
                  )
                }
              />
            ))}
          </div>
          <Pagination page={page} hasMore={hasMore && !loading} onPrev={prev} onNext={() => next(stops.length)} info={`Page ${page}`} />
        </>
      ) : null}
    </div>
  );
}
