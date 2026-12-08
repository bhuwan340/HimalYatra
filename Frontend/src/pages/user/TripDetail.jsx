import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Plus, Calendar, Wallet, Clock, MapPin } from 'lucide-react';
import { tripService } from '../../services/tripService.js';
import { hotelService } from '../../services/hotelService.js';
import { placeService } from '../../services/placeService.js';
import { busStopService } from '../../services/busStopService.js';
import TripRouteMap from '../../maps/TripRouteMap.jsx';
import { Modal, ConfirmDialog } from '../../components/ui/overlays.jsx';
import { Button, Field, Input, Select, Badge } from '../../components/ui/primitives.jsx';
import { PageHeader, EmptyState, ErrorState, SkeletonLines } from '../../components/ui/feedback.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDate, formatNPR } from '../../utils/format.js';
import { TRIP_STATUSES } from '../../utils/constants.js';

const statusTone = (s) => ({ planned: 'marigold', active: 'green', completed: 'blue', cancelled: 'red' }[s] || 'neutral');

/**
 * Trip detail — shows the itinerary and the OSRM route.
 *
 * The trip join rows (GET /trips/:id) do NOT include latitude/longitude, so
 * coordinates are reconstructed by fetching each entity's full record from the
 * public by-id endpoints.
 */
export default function TripDetail() {
  const { trip_id } = useParams();
  const toast = useToast();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [places, setPlaces] = useState([]);
  const [busStops, setBusStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mapItems, setMapItems] = useState(null); // entities with coordinates
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const [editForm, setEditForm] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await tripService.getById(trip_id);
      if (!res?.trip) throw new Error('Trip not found');
      setTrip(res.trip);
      setHotels(res.hotels || []);
      setPlaces(res.places || []);
      setBusStops(res.busStops || []);
      setEditForm({
        trip_name: res.trip.trip_name,
        start_date: res.trip.start_date || '',
        end_date: res.trip.end_date || '',
        estimated_time: res.trip.estimated_time || '',
        estimated_budget: res.trip.estimated_budget ?? '',
        status: res.trip.status || 'planned',
      });

      // Reconstruct coordinates from public by-id endpoints
      const [hs, ps, bs] = await Promise.all([
        Promise.all((res.hotels || []).map((h) => hotelService.getById(h.hotel_id).catch(() => null))),
        Promise.all((res.places || []).map((p) => placeService.getById(p.place_id).catch(() => null))),
        Promise.all((res.busStops || []).map((b) => busStopService.getById(b.bus_stop_id).catch(() => null))),
      ]);
      setMapItems({ hotels: hs.filter(Boolean), places: ps.filter(Boolean), busStops: bs.filter(Boolean) });
    } catch (err) {
      setError(err?.message || 'Failed to load trip');
    } finally {
      setLoading(false);
    }
  }, [trip_id]);

  useEffect(() => {
    load();
  }, [load]);

  const removeItem = async (kind, id) => {
    try {
      if (kind === 'hotel') await tripService.removeHotel(trip_id, id);
      else if (kind === 'place') await tripService.removePlace(trip_id, id);
      else await tripService.removeBusStop(trip_id, id);
      toast.success('Removed from trip');
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not remove item');
    }
  };

  const saveTrip = async () => {
    if (!editForm.trip_name?.trim()) return toast.error('Trip name is required');
    setBusy(true);
    try {
      await tripService.update(trip_id, {
        trip_name: editForm.trip_name.trim(),
        start_date: editForm.start_date || null,
        end_date: editForm.end_date || null,
        estimated_time: editForm.estimated_time || null,
        estimated_budget: editForm.estimated_budget ? Number(editForm.estimated_budget) : null,
        status: editForm.status || 'planned',
      });
      toast.success('Trip updated');
      setEditOpen(false);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not update trip');
    } finally {
      setBusy(false);
    }
  };

  const deleteTrip = async () => {
    setBusy(true);
    try {
      await tripService.remove(trip_id);
      toast.success('Trip deleted');
      navigate('/plans');
    } catch (err) {
      toast.error(err?.message || 'Could not delete trip');
      setDeleteOpen(false);
    } finally {
      setBusy(false);
    }
  };

  const items = useMemo(() => {
    const list = [
      ...busStops.map((b) => ({ key: `b-${b.bus_stop_id}`, kind: 'bus', id: b.bus_stop_id, order: b.stop_order, name: b.stop_name, meta: b.city })),
      ...places.map((p) => ({ key: `p-${p.place_id}`, kind: 'place', id: p.place_id, order: p.visit_order, name: p.place_name, meta: p.city })),
      ...hotels.map((h) => ({ key: `h-${h.hotel_id}`, kind: 'hotel', id: h.hotel_id, order: h.visit_order, name: h.hotel_name, meta: h.city })),
    ].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    return list;
  }, [hotels, places, busStops]);

  if (loading) {
    return (
      <div className="container section-pad">
        <SkeletonLines lines={4} />
        <div className="skeleton" style={{ height: 420, marginTop: 16, borderRadius: 'var(--r-lg)' }} />
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="container section-pad">
        <ErrorState message={error || 'Trip not found'} />
        <Link to="/plans" className="btn btn-outline mt-2"><ArrowLeft size={14} /> My plans</Link>
      </div>
    );
  }

  const mapHotels = mapItems?.hotels || [];
  const mapPlaces = mapItems?.places || [];
  const mapBusStops = mapItems?.busStops || [];

  return (
    <div className="container section-pad fade-in">
      <Link to="/plans" className="btn btn-ghost btn-sm mb-2"><ArrowLeft size={14} /> My plans</Link>

      <PageHeader
        title={trip.trip_name}
        subtitle={`Created ${formatDate(trip.created_at)}`}
        actions={
          <>
            <Badge tone={statusTone(trip.status)}>{trip.status}</Badge>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}><Pencil size={14} /> Edit</Button>
            <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}><Trash2 size={14} /> Delete</Button>
          </>
        }
      />

      <div className="flex wrap gap-2 text-muted text-small mb-3">
        {trip.start_date ? <span className="flex items-center gap-1"><Calendar size={14} /> {formatDate(trip.start_date)}{trip.end_date ? ` → ${formatDate(trip.end_date)}` : ''}</span> : null}
        {trip.estimated_time ? <span className="flex items-center gap-1"><Clock size={14} /> {trip.estimated_time}</span> : null}
        {trip.estimated_budget ? <span className="flex items-center gap-1"><Wallet size={14} /> {formatNPR(trip.estimated_budget)}</span> : null}
      </div>

      <div className="detail-grid">
        <div>
          <h3>Itinerary</h3>
          {items.length === 0 ? (
            <EmptyState
              title="This trip is empty"
              message="Add places, hotels or bus stops to build your route."
            />
          ) : (
            <div>
              {items.map((it) => (
                <div key={it.key} className="trip-item">
                  <span className="order">{it.order ?? '•'}</span>
                  <div className="ti-info">
                    <b>
                      {it.kind === 'hotel' ? '🛏 ' : it.kind === 'bus' ? '🚌 ' : '📍 '}
                      {it.name}
                    </b>
                    <small>{it.meta}</small>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => removeItem(it.kind, it.id)}>
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          <Link to={`/plans/${trip_id}/add`} className="btn btn-outline btn-sm mt-2">
            <Plus size={14} /> Add more to this trip
          </Link>
        </div>

        <aside className="detail-side">
          <div className="card card-pad" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--line)' }}>
              <h4 style={{ margin: 0 }}>Route map</h4>
            </div>
            {mapHotels.length + mapPlaces.length + mapBusStops.length >= 2 ? (
              <TripRouteMap
                hotels={mapHotels.map((h) => ({ hotel_id: h.hotel_id, hotel_name: h.name, latitude: h.latitude, longitude: h.longitude }))}
                places={mapPlaces.map((p) => ({ place_id: p.place_id, place_name: p.name, latitude: p.latitude, longitude: p.longitude }))}
                busStops={mapBusStops.map((b) => ({ bus_stop_id: b.bus_stop_id, stop_name: b.name, latitude: b.latitude, longitude: b.longitude }))}
                height={420}
              />
            ) : (
              <div className="empty-state" style={{ padding: 40 }}>
                <MapPin size={36} strokeWidth={1.2} />
                <p style={{ marginTop: 8 }}>Add at least two items to see the route.</p>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Edit modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit trip">
        <Field label="Trip name" required>
          <Input value={editForm.trip_name || ''} onChange={(e) => setEditForm((f) => ({ ...f, trip_name: e.target.value }))} />
        </Field>
        <div className="input-group">
          <Field label="Start date"><Input type="date" value={editForm.start_date || ''} onChange={(e) => setEditForm((f) => ({ ...f, start_date: e.target.value }))} /></Field>
          <Field label="End date"><Input type="date" value={editForm.end_date || ''} onChange={(e) => setEditForm((f) => ({ ...f, end_date: e.target.value }))} /></Field>
        </div>
        <div className="input-group">
          <Field label="Estimated time"><Input value={editForm.estimated_time || ''} onChange={(e) => setEditForm((f) => ({ ...f, estimated_time: e.target.value }))} placeholder="7 days" /></Field>
          <Field label="Budget (NPR)"><Input type="number" min="0" value={editForm.estimated_budget ?? ''} onChange={(e) => setEditForm((f) => ({ ...f, estimated_budget: e.target.value }))} /></Field>
        </div>
        <Field label="Status">
          <Select value={editForm.status || 'planned'} onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value }))}>
            {TRIP_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </Field>
        <div className="flex justify-between mt-3">
          <Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button onClick={saveTrip} loading={busy}>Save changes</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={deleteTrip}
        loading={busy}
        title="Delete this trip?"
        message={`"${trip.trip_name}" and all of its items will be permanently removed.`}
      />
    </div>
  );
}
