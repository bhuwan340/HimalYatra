import { useCallback, useEffect, useState } from 'react';
import { Hotel as HotelIcon } from 'lucide-react';
import { hotelService } from '../../services/hotelService.js';
import { EntityCard } from '../../components/EntityCard.jsx';
import { SearchBar } from '../../components/SearchBar.jsx';
import { FilterSelect, toOptions } from '../../components/FilterSelect.jsx';
import { Pagination } from '../../components/ui/table.jsx';
import { PageHeader, SkeletonCards, EmptyState, ErrorState } from '../../components/ui/feedback.jsx';
import { NEPAL_CITIES, HOTEL_CATEGORIES, PRICE_CATEGORIES, PAGE_SIZES } from '../../utils/constants.js';
import { usePage } from '../../hooks/usePage.js';

/**
 * Hotels — search by name + filter by city / hotel_category / price_category.
 * Backend filter endpoints are single-criteria, so the most specific filter
 * drives the API call and the remaining criteria are applied client-side.
 */
export default function Hotels() {
  const { limit, offset, page, hasMore, setHasMore, next, prev, changeLimit, reset } = usePage(9);
  const [term, setTerm] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [priceCategory, setPriceCategory] = useState('');
  const [hotels, setHotels] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPage = useCallback(
    async (searchTerm, c, cat, pc, l, o) => {
      setLoading(true);
      setError(null);
      try {
        // Backend v2: combined filters (name/city/hotel_category/price_category)
        // + sorting + real `total` are handled server-side in one call.
        const rows = await hotelService.list({
          name: searchTerm || undefined,
          city: c || undefined,
          hotel_category: cat || undefined,
          price_category: pc || undefined,
          limit: l,
          offset: o,
        });
        setHotels(rows);
        setHasMore(rows.total != null ? o + rows.length < rows.total : rows.length === l);
      } catch (err) {
        setError(err?.message || 'Failed to load hotels');
        setHotels([]);
      } finally {
        setLoading(false);
      }
    },
    [setHasMore]
  );

  useEffect(() => {
    fetchPage(term, city, category, priceCategory, limit, offset);
  }, [term, city, category, priceCategory, limit, offset, fetchPage]);

  const applyFilter = (setter) => (value) => {
    setter(value);
    reset();
  };

  return (
    <div className="container section-pad fade-in">
      <PageHeader
        title="Hotels in Nepal"
        subtitle="From heritage boutique stays in Kathmandu to lakeside retreats in Pokhara"
        actions={
          <div className="flex items-center gap-1">
            <HotelIcon size={18} style={{ color: 'var(--green-700)' }} />
            <span className="text-muted text-small">{hotels ? `${hotels.length} shown` : '…'}</span>
          </div>
        }
      />

      <div className="filters-bar">
        <div className="field wide">
          <label>Search by name</label>
          <SearchBar placeholder="Search hotels…" onSearch={applyFilter(setTerm)} initial={term} />
        </div>
        <FilterSelect label="City" value={city} onChange={applyFilter(setCity)} options={toOptions(NEPAL_CITIES)} />
        <FilterSelect label="Hotel category" value={category} onChange={applyFilter(setCategory)} options={toOptions(HOTEL_CATEGORIES)} />
        <FilterSelect label="Price category" value={priceCategory} onChange={applyFilter(setPriceCategory)} options={toOptions(PRICE_CATEGORIES)} />
        <div className="field">
          <label>Page size</label>
          <select className="select" value={limit} onChange={(e) => changeLimit(Number(e.target.value))} style={{ minWidth: 90 }}>
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {error ? <ErrorState message={error} onRetry={() => fetchPage(term, city, category, priceCategory, limit, offset)} /> : null}
      {!hotels && !error ? <SkeletonCards count={6} /> : null}
      {hotels && hotels.length === 0 && !error ? (
        <EmptyState title="No hotels found" message="Try a different name, city or category." />
      ) : null}
      {hotels && hotels.length > 0 ? (
        <>
          <div className="grid-cards">
            {hotels.map((h) => (
              <EntityCard key={h.hotel_id} entity={h} kind="hotel" to={`/hotels/${h.hotel_id}`} />
            ))}
          </div>
          <Pagination page={page} hasMore={hasMore && !loading} onPrev={prev} onNext={() => next(hotels.length)} info={`Page ${page}`} />
        </>
      ) : null}
    </div>
  );
}
