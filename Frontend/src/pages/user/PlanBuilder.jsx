import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown, ChevronUp, Plus, Trash2, MapPin, CalendarDays } from 'lucide-react';
import { tripService } from '../../services/tripService.js';
import { hotelService } from '../../services/hotelService.js';
import { placeService } from '../../services/placeService.js';
import { busStopService } from '../../services/busStopService.js';
import TripRouteMap from '../../maps/TripRouteMap.jsx';
import { SearchBar } from '../../components/SearchBar.jsx';
import { Button, Field, Input } from '../../components/ui/primitives.jsx';
import { PageHeader, EmptyState } from '../../components/ui/feedback.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';

const STEPS = [
  { id: 1, label: 'Trip details' },
  { id: 2, label: 'Places' },
  { id: 3, label: 'Hotels' },
  { id: 4, label: 'Bus stops' },
  { id: 5, label: 'Route & create' },
];

const PAGE = 12;

/**
 * Plan builder — create a trip by selecting places, hotels and bus stops,
 * preview the OSRM route, then POST /trips/create with the exact backend shape.
 */
export default function PlanBuilder() {
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Step 1 — trip info
  const [tripName, setTripName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [nameError, setNameError] = useState('');

  // Steps 2–4 — selections (kept with coordinates for the map preview)
  const [places, setPlaces] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [busStops, setBusStops] = useState([]);

  const canContinue = (s) => {
    if (s === 1) return tripName.trim().length > 0;
    if (s === 2) return places.length > 0;
    if (s === 3) return true; // hotels optional
    if (s === 4) return true; // bus stops optional
    return true;
  };

  const goNext = () => {
    if (step === 1 && !tripName.trim()) {
      setNameError('Give your trip a name');
      return;
    }
    if (step < 5) setStep((s) => s + 1);
  };

  const createTrip = async () => {
    if (!tripName.trim()) {
      setNameError('Give your trip a name');
      setStep(1);
      return;
    }
    setSubmitting(true);
    try {
      const trip_id = await tripService.create({
        trip_name: tripName.trim(),
        start_date: startDate || null,
        end_date: endDate || null,
        estimated_time: estimatedTime || null,
        estimated_budget: estimatedBudget ? Number(estimatedBudget) : null,
        places: places.map((p, i) => ({ place_id: p.place_id, visit_order: i + 1 })),
        hotels: hotels.map((h, i) => ({
          hotel_id: h.hotel_id,
          check_in: h.check_in || null,
          check_out: h.check_out || null,
          visit_order: i + 1,
        })),
        busStops: busStops.map((b, i) => ({ bus_stop_id: b.bus_stop_id, stop_order: i + 1 })),
      });
      toast.success('Trip created — shubha yatra!');
      navigate(`/plans/${trip_id}`);
    } catch (err) {
      toast.error(err?.message || 'Failed to create trip');
    } finally {
      setSubmitting(false);
    }
  };

  const move = (list, setList, idx, dir) => {
    const next = [...list];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setList(next);
  };

  return (
    <div className="container section-pad fade-in">
      <PageHeader title="Plan a new trip" subtitle="Build your itinerary step by step — the route map is generated for you" />

      <div className="builder-steps">
        {STEPS.map((s) => (
          <button
            key={s.id}
            className={`step-chip ${step > s.id ? 'done' : ''} ${step === s.id ? 'current' : ''}`}
            onClick={() => s.id < step && setStep(s.id)}
            disabled={s.id > step}
          >
            <span className="n">{step > s.id ? <Check size={11} /> : s.id}</span> {s.label}
          </button>
        ))}
      </div>

      <div className="detail-grid">
        {/* ── Left: step content ─────────────────────────────────────── */}
        <div className="card card-pad">
          {step === 1 && (
            <TripInfoForm
              tripName={tripName}
              setTripName={(v) => { setTripName(v); setNameError(''); }}
              nameError={nameError}
              startDate={startDate} setStartDate={setStartDate}
              endDate={endDate} setEndDate={setEndDate}
              estimatedTime={estimatedTime} setEstimatedTime={setEstimatedTime}
              estimatedBudget={estimatedBudget} setEstimatedBudget={setEstimatedBudget}
            />
          )}

          {step === 2 && (
            <PickerStep
              title="Select places to visit"
              entityKind="place"
              fetchPage={(q, l, o) => (q ? placeService.searchByName(q, l, o) : placeService.getByRating(l, o))}
              selected={places}
              setSelected={setPlaces}
              nameOf={(p) => p.name}
              metaOf={(p) => `${p.city || ''}${p.category ? ` · ${p.category}` : ''}${p.rating != null ? ` · ★ ${p.rating}` : ''}`}
              thumbOf={(p) => p.images?.[0]?.image_url}
              orderLabel="Visit order"
              move={move}
            />
          )}

          {step === 3 && (
            <PickerStep
              title="Select hotels (optional)"
              entityKind="hotel"
              fetchPage={(q, l, o) => (q ? hotelService.searchByName(q, l, o) : hotelService.getTopRated(l, o))}
              selected={hotels}
              setSelected={setHotels}
              nameOf={(h) => h.name}
              metaOf={(h) => `${h.city || ''}${h.hotel_category ? ` · ${h.hotel_category}` : ''}`}
              thumbOf={(h) => h.images?.[0]?.image_url}
              orderLabel="Stay order"
              move={move}
              withDates
            />
          )}

          {step === 4 && (
            <PickerStep
              title="Select bus stops (optional)"
              entityKind="bus"
              fetchPage={(q, l, o) => (q ? busStopService.searchByName(q, l, o) : busStopService.getAll(l, o))}
              selected={busStops}
              setSelected={setBusStops}
              nameOf={(b) => b.name}
              metaOf={(b) => b.city || ''}
              thumbOf={() => null}
              orderLabel="Stop order"
              move={move}
            />
          )}

          {step === 5 && (
            <div>
              <h3>Review & create</h3>
              <p className="text-muted text-small">
                {places.length} place{places.length === 1 ? '' : 's'} · {hotels.length} hotel{hotels.length === 1 ? '' : 's'} · {busStops.length} bus stop{busStops.length === 1 ? '' : 's'}
              </p>
              <ul style={{ margin: '12px 0 0', paddingLeft: 20, fontSize: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {places.map((p, i) => <li key={p.place_id}><b>{i + 1}.</b> {p.name} <span className="text-muted">({p.city})</span></li>)}
                {hotels.map((h, i) => <li key={h.hotel_id}><b>{i + 1}.</b> 🛏 {h.name} <span className="text-muted">({h.city})</span></li>)}
                {busStops.map((b, i) => <li key={b.bus_stop_id}><b>{i + 1}.</b> 🚌 {b.name} <span className="text-muted">({b.city})</span></li>)}
              </ul>
              <Button className="btn-block btn-lg mt-3" loading={submitting} onClick={createTrip}>
                <Plus size={16} /> Create trip
              </Button>
            </div>
          )}

          <div className="flex justify-between mt-4">
            <Button variant="ghost" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}>
              ← Back
            </Button>
            {step < 5 ? (
              <Button onClick={goNext} disabled={!canContinue(step)}>
                Continue →
              </Button>
            ) : null}
          </div>
        </div>

        {/* ── Right: live map preview ────────────────────────────────── */}
        <aside className="detail-side">
          <div className="card card-pad" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--line)' }}>
              <h4 style={{ margin: 0 }}>Route preview</h4>
            </div>
            {places.length + hotels.length + busStops.length >= 2 ? (
              <TripRouteMap
                places={places.map((p) => ({ place_id: p.place_id, place_name: p.name, latitude: p.latitude, longitude: p.longitude }))}
                hotels={hotels.map((h) => ({ hotel_id: h.hotel_id, hotel_name: h.name, latitude: h.latitude, longitude: h.longitude }))}
                busStops={busStops.map((b) => ({ bus_stop_id: b.bus_stop_id, stop_name: b.name, latitude: b.latitude, longitude: b.longitude }))}
                height={420}
              />
            ) : (
              <div className="empty-state" style={{ padding: 40 }}>
                <MapPin size={36} strokeWidth={1.2} />
                <p style={{ marginTop: 8 }}>Select at least two items to preview the route.</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ── Step 1 ────────────────────────────────────────────────────────────── */
function TripInfoForm(props) {
  return (
    <div>
      <h3>Trip details</h3>
      <Field label="Trip name" required error={props.nameError}>
        <Input value={props.tripName} onChange={(e) => props.setTripName(e.target.value)} placeholder="e.g. Annapurna Base Camp Trek" error={props.nameError} />
      </Field>
      <div className="input-group">
        <Field label="Start date">
          <Input type="date" value={props.startDate} onChange={(e) => props.setStartDate(e.target.value)} />
        </Field>
        <Field label="End date">
          <Input type="date" value={props.endDate} onChange={(e) => props.setEndDate(e.target.value)} />
        </Field>
      </div>
      <div className="input-group">
        <Field label="Estimated time" hint="e.g. 7 days">
          <Input value={props.estimatedTime} onChange={(e) => props.setEstimatedTime(e.target.value)} placeholder="7 days" />
        </Field>
        <Field label="Estimated budget (NPR)">
          <Input type="number" min="0" value={props.estimatedBudget} onChange={(e) => props.setEstimatedBudget(e.target.value)} placeholder="50000" />
        </Field>
      </div>
      <div className="notice info mt-2">
        <CalendarDays size={16} className="n-icon" />
        <div>Dates and budget are optional — the backend accepts them as null.</div>
      </div>
    </div>
  );
}

/* ── Steps 2–4 ─────────────────────────────────────────────────────────── */
function PickerStep({ title, entityKind, fetchPage, selected, setSelected, nameOf, metaOf, thumbOf, orderLabel, move, withDates = false }) {
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 400);
  const [rows, setRows] = useState(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const selectedIds = useMemo(() => new Set(selected.map((x) => x[entityKind === 'place' ? 'place_id' : entityKind === 'hotel' ? 'hotel_id' : 'bus_stop_id'])), [selected, entityKind]);

  const load = async (q, o, append = false) => {
    try {
      const list = await fetchPage(q, PAGE, o);
      setRows((prev) => (append ? [...(prev || []), ...list] : list));
      setHasMore(list.length === PAGE);
      setOffset(o + PAGE);
    } catch {
      setRows([]);
    }
  };

  useEffect(() => {
    load(debounced.trim(), 0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const toggle = (item) => {
    const idKey = entityKind === 'place' ? 'place_id' : entityKind === 'hotel' ? 'hotel_id' : 'bus_stop_id';
    const exists = selected.some((x) => x[idKey] === item[idKey]);
    if (exists) setSelected(selected.filter((x) => x[idKey] !== item[idKey]));
    else setSelected([...selected, { ...item }]);
  };

  const updateHotelDates = (hotelId, field, value) => {
    setSelected(selected.map((h) => (h.hotel_id === hotelId ? { ...h, [field]: value } : h)));
  };

  return (
    <div>
      <h3>{title}</h3>
      <SearchBar placeholder="Search to add…" onSearch={setQuery} />
      <div className="mt-2" style={{ maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {!rows ? (
          <div className="skeleton sk-line" />
        ) : rows.length === 0 ? (
          <EmptyState title="Nothing to add" message="No results for this search." />
        ) : (
          rows.map((item) => {
            const idKey = entityKind === 'place' ? 'place_id' : entityKind === 'hotel' ? 'hotel_id' : 'bus_stop_id';
            const isSel = selectedIds.has(item[idKey]);
            return (
              <div key={item[idKey]} className={`pick-row ${isSel ? 'selected' : ''}`} onClick={() => toggle(item)}>
                {thumbOf(item) ? <img className="pr-thumb" src={thumbOf(item)} alt="" /> : null}
                <div className="pr-info">
                  <b>{nameOf(item)}</b>
                  <small>{metaOf(item)}</small>
                </div>
                {isSel ? (
                  <span className="badge badge-green"><Check size={12} /> Added</span>
                ) : (
                  <span className="btn btn-outline btn-sm"><Plus size={13} /> Add</span>
                )}
              </div>
            );
          })
        )}
        {hasMore ? (
          <button className="btn btn-ghost" onClick={() => load(debounced.trim(), offset, true)}>Load more</button>
        ) : null}
      </div>

      {/* Selected list */}
      {selected.length > 0 ? (
        <div className="mt-3">
          <div className="text-small" style={{ fontWeight: 600, color: 'var(--green-800)', marginBottom: 8 }}>
            {orderLabel} — {selected.length} selected
          </div>
          <div>
            {selected.map((item, idx) => {
              const idKey = entityKind === 'place' ? 'place_id' : entityKind === 'hotel' ? 'hotel_id' : 'bus_stop_id';
              return (
                <div key={item[idKey]} className="trip-item">
                  <span className="order">{idx + 1}</span>
                  <div className="ti-info">
                    <b>{nameOf(item)}</b>
                    <small>{metaOf(item)}</small>
                    {withDates ? (
                      <div className="flex gap-1 mt-1" onClick={(e) => e.stopPropagation()}>
                        <input type="date" className="input" style={{ padding: '3px 8px', fontSize: 12 }} value={item.check_in || ''} onChange={(e) => updateHotelDates(item.hotel_id, 'check_in', e.target.value)} aria-label="Check-in" />
                        <input type="date" className="input" style={{ padding: '3px 8px', fontSize: 12 }} value={item.check_out || ''} onChange={(e) => updateHotelDates(item.hotel_id, 'check_out', e.target.value)} aria-label="Check-out" />
                      </div>
                    ) : null}
                  </div>
                  <div className="flex gap-1">
                    <button className="btn btn-ghost btn-icon" onClick={() => move(selected, setSelected, idx, -1)} aria-label="Move up"><ChevronUp size={15} /></button>
                    <button className="btn btn-ghost btn-icon" onClick={() => move(selected, setSelected, idx, 1)} aria-label="Move down"><ChevronDown size={15} /></button>
                    <button className="btn btn-danger btn-icon" onClick={() => setSelected(selected.filter((_, i) => i !== idx))} aria-label="Remove"><Trash2 size={15} /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
