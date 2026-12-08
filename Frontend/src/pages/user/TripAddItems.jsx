import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Check } from 'lucide-react';
import { tripService } from '../../services/tripService.js';
import { hotelService } from '../../services/hotelService.js';
import { placeService } from '../../services/placeService.js';
import { busStopService } from '../../services/busStopService.js';
import { SearchBar } from '../../components/SearchBar.jsx';
import { Button } from '../../components/ui/primitives.jsx';
import { PageHeader, EmptyState } from '../../components/ui/feedback.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';

const PAGE = 12;
const TABS = [
  { id: 'places', label: 'Places' },
  { id: 'hotels', label: 'Hotels' },
  { id: 'bus', label: 'Bus stops' },
];

/**
 * Add places/hotels/bus stops to an existing trip via the
 * POST /trips/:id/{places,hotels,busstops} endpoints.
 */
export default function TripAddItems() {
  const { trip_id } = useParams();
  const toast = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('places');
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 400);
  const [rows, setRows] = useState(null);
  const [selected, setSelected] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [existing, setExisting] = useState({ places: [], hotels: [], bus: [] });
  const [submitting, setSubmitting] = useState(false);

  // Load existing trip items so already-added entries are disabled
  useEffect(() => {
    tripService
      .getById(trip_id)
      .then((res) => {
        if (res) setExisting({ places: res.places || [], hotels: res.hotels || [], bus: res.busStops || [] });
      })
      .catch(() => {});
  }, [trip_id]);

  const fetchList = async (q, o, append) => {
    const list =
      tab === 'places'
        ? q ? await placeService.searchByName(q, PAGE, o) : await placeService.getByRating(PAGE, o)
        : tab === 'hotels'
          ? q ? await hotelService.searchByName(q, PAGE, o) : await hotelService.getTopRated(PAGE, o)
          : q ? await busStopService.searchByName(q, PAGE, o) : await busStopService.getAll(PAGE, o);
    setRows((prev) => (append ? [...(prev || []), ...list] : list));
    setHasMore(list.length === PAGE);
    setOffset(o + PAGE);
  };

  useEffect(() => {
    fetchList(debounced.trim(), 0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced, tab]);

  const idKey = tab === 'places' ? 'place_id' : tab === 'hotels' ? 'hotel_id' : 'bus_stop_id';
  const existingIds = new Set(existing[tab].map((x) => x[idKey]));
  const selectedIds = new Set(selected.map((x) => x[idKey]));

  const toggle = (item) => {
    if (existingIds.has(item[idKey])) return;
    setSelected((prev) => (selectedIds.has(item[idKey]) ? prev.filter((x) => x[idKey] !== item[idKey]) : [...prev, item]));
  };

  const submit = async () => {
    if (!selected.length) return;
    setSubmitting(true);
    try {
      if (tab === 'places') await tripService.addPlaces(trip_id, selected.map((p, i) => ({ place_id: p.place_id, visit_order: i + 1 })));
      else if (tab === 'hotels') await tripService.addHotels(trip_id, selected.map((h, i) => ({ hotel_id: h.hotel_id, visit_order: i + 1 })));
      else await tripService.addBusStops(trip_id, selected.map((b, i) => ({ bus_stop_id: b.bus_stop_id, stop_order: i + 1 })));
      toast.success('Added to trip');
      navigate(`/plans/${trip_id}`);
    } catch (err) {
      toast.error(err?.message || 'Could not add items');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section-pad fade-in">
      <Link to={`/plans/${trip_id}`} className="btn btn-ghost btn-sm mb-2"><ArrowLeft size={14} /> Back to trip</Link>
      <PageHeader title="Add to this trip" subtitle="Pick items — already-added items are disabled" />

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => { setTab(t.id); setSelected([]); }}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="filters-bar" style={{ maxWidth: 520 }}>
        <div className="field wide">
          <label>Search</label>
          <SearchBar placeholder="Search to add…" onSearch={setQuery} />
        </div>
      </div>

      <div style={{ maxWidth: 680 }}>
        <div style={{ maxHeight: 360, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {!rows ? <div className="skeleton sk-line" /> : rows.length === 0 ? (
            <EmptyState title="Nothing to add" message="No results for this search." />
          ) : (
            rows.map((item) => {
              const isExisting = existingIds.has(item[idKey]);
              const isSel = selectedIds.has(item[idKey]);
              return (
                <div key={item[idKey]} className={`pick-row ${isSel ? 'selected' : ''} ${isExisting ? 'opacity-disabled' : ''}`}
                  style={isExisting ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                  onClick={() => !isExisting && toggle(item)}>
                  {tab !== 'bus' && item.images?.[0]?.image_url ? <img className="pr-thumb" src={item.images[0].image_url} alt="" /> : null}
                  <div className="pr-info">
                    <b>{item.name}</b>
                    <small>{item.city || ''}{tab === 'places' && item.category ? ` · ${item.category}` : ''}</small>
                  </div>
                  {isExisting ? <span className="badge badge-neutral">Already added</span>
                    : isSel ? <span className="badge badge-green"><Check size={12} /> Selected</span>
                    : <span className="btn btn-outline btn-sm"><Plus size={13} /> Add</span>}
                </div>
              );
            })
          )}
          {hasMore ? <button className="btn btn-ghost" onClick={() => fetchList(debounced.trim(), offset, true)}>Load more</button> : null}
        </div>

        <div className="flex items-center gap-2 mt-3">
          <Button onClick={submit} loading={submitting} disabled={!selected.length}>
            <Plus size={15} /> Add {selected.length} selected
          </Button>
          <Link to={`/plans/${trip_id}`} className="btn btn-ghost">Cancel</Link>
        </div>
      </div>
    </div>
  );
}
