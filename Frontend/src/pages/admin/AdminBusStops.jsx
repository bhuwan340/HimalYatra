import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { DataTable, Pagination } from '../../components/ui/table.jsx';
import { Modal, ConfirmDialog } from '../../components/ui/overlays.jsx';
import { Button, Field, Input } from '../../components/ui/primitives.jsx';
import { SearchBar } from '../../components/SearchBar.jsx';
import { PageHeader, ErrorState } from '../../components/ui/feedback.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { usePage } from '../../hooks/usePage.js';
import { NEPAL_CITIES } from '../../utils/constants.js';

const EMPTY = { name: '', city: '', address: '', contact: '', latitude: '', longitude: '' };

/** Bus stops CRUD — JSON create/update with the destinations array (repeating inputs). */
export default function AdminBusStops() {
  const toast = useToast();
  const { limit, offset, page, hasMore, setHasMore, next, prev, changeLimit, reset } = usePage(10);

  const [stops, setStops] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formErrors, setFormErrors] = useState({});
  const [destinations, setDestinations] = useState([]); // [{destination_id?, destination_name}]
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    try {
      const rows = await adminService.getBusStops(1000, 0);
      setStops(rows);
      setError(null);
    } catch (err) {
      setError(err?.message || 'Failed to load bus stops');
      setStops([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (!stops) return [];
    return stops.filter(
      (b) =>
        !query ||
        b.name?.toLowerCase().includes(query.toLowerCase()) ||
        b.city?.toLowerCase().includes(query.toLowerCase())
    );
  }, [stops, query]);

  const paged = useMemo(() => filtered.slice(offset, offset + limit), [filtered, offset, limit]);
  useEffect(() => setHasMore(offset + limit < filtered.length), [filtered, offset, limit, setHasMore]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setDestinations([]);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setForm({
      name: b.name || '', city: b.city || '', address: b.address || '',
      contact: b.contact || '', latitude: b.latitude ?? '', longitude: b.longitude ?? '',
    });
    setDestinations((b.destinations || []).map((d) => ({ destination_id: d.destination_id, destination_name: d.destination_name })));
    setFormErrors({});
    setFormOpen(true);
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const setDest = (i, value) => setDestinations((list) => list.map((d, idx) => (idx === i ? { ...d, destination_name: value } : d)));
  const addDest = () => setDestinations((list) => [...list, { destination_name: '' }]);
  const removeDest = (i) => setDestinations((list) => list.filter((_, idx) => idx !== i));

  const save = async () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.city.trim()) errs.city = 'City is required';
    setFormErrors(errs);
    if (Object.keys(errs).length) return;

    const cleanDestinations = destinations
      .map((d) => ({ ...(d.destination_id ? { destination_id: d.destination_id } : {}), destination_name: d.destination_name.trim() }))
      .filter((d) => d.destination_name);

    setSaving(true);
    try {
      const payload = {
        ...form,
        latitude: form.latitude === '' ? null : Number(form.latitude),
        longitude: form.longitude === '' ? null : Number(form.longitude),
      };
      if (editing) {
        await adminService.updateBusStop(editing.bus_stop_id, payload, cleanDestinations);
        toast.success('Bus stop updated');
      } else {
        await adminService.addBusStop(payload, cleanDestinations);
        toast.success('Bus stop created');
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not save bus stop');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await adminService.deleteBusStop(deleting.bus_stop_id);
      toast.success('Bus stop deleted');
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not delete bus stop');
    }
  };

  const columns = [
    { key: 'name', label: 'Name', render: (b) => <b>{b.name}</b> },
    { key: 'city', label: 'City' },
    { key: 'address', label: 'Address', render: (b) => b.address || '—' },
    { key: 'contact', label: 'Contact', render: (b) => b.contact || '—' },
    {
      key: 'destinations', label: 'Destinations', render: (b) =>
        b.destinations?.length ? (
          <div className="flex wrap gap-1" style={{ maxWidth: 260 }}>
            {b.destinations.slice(0, 4).map((d) => <span key={d.destination_id || d.destination_name} className="chip" style={{ fontSize: 11, padding: '1px 8px' }}>{d.destination_name}</span>)}
            {b.destinations.length > 4 ? <span className="chip" style={{ fontSize: 11, padding: '1px 8px' }}>+{b.destinations.length - 4}</span> : null}
          </div>
        ) : '—',
    },
    {
      key: 'actions', label: 'Actions', render: (b) => (
        <div className="actions">
          <Button variant="ghost" size="sm" title="Edit" onClick={() => openEdit(b)}><Pencil size={14} /></Button>
          <Button variant="danger" size="sm" title="Delete" onClick={() => setDeleting(b)}><Trash2 size={14} /></Button>
        </div>
      ),
    },
  ];

  return (
    <div className="fade-in">
      <PageHeader title="Bus stops" subtitle={`${filtered.length} stop(s) with destination routes`} actions={<Button onClick={openCreate}><Plus size={15} /> Add bus stop</Button>} />

      <div className="toolbar">
        <div className="toolbar-search"><SearchBar placeholder="Search by name or city…" onSearch={setQuery} /></div>
        <div className="toolbar-actions">
          <select className="select" value={limit} onChange={(e) => changeLimit(Number(e.target.value))} style={{ width: 110 }}>
            {[10, 20, 50].map((s) => <option key={s} value={s}>{s} / page</option>)}
          </select>
        </div>
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {stops ? <DataTable columns={columns} rows={paged} rowKey={(b) => b.bus_stop_id} /> : null}
      <Pagination page={page} hasMore={hasMore} onPrev={prev} onNext={() => next(paged.length)} info={`${filtered.length} total · page ${page}`} />

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? `Edit bus stop #${editing.bus_stop_id}` : 'Add bus stop'} size="lg">
        <div className="input-group">
          <Field label="Name" required error={formErrors.name}><Input value={form.name} onChange={set('name')} error={formErrors.name} /></Field>
          <Field label="City" required error={formErrors.city}><Input value={form.city} onChange={set('city')} error={formErrors.city} list="city-list" /></Field>
        </div>
        <datalist id="city-list">{NEPAL_CITIES.map((c) => <option key={c} value={c} />)}</datalist>
        <div className="input-group">
          <Field label="Address"><Input value={form.address} onChange={set('address')} /></Field>
          <Field label="Contact"><Input value={form.contact} onChange={set('contact')} placeholder="+977 98…" /></Field>
        </div>
        <div className="input-group">
          <Field label="Latitude"><Input type="number" step="any" value={form.latitude} onChange={set('latitude')} /></Field>
          <Field label="Longitude"><Input type="number" step="any" value={form.longitude} onChange={set('longitude')} /></Field>
        </div>

        <Field label="Destinations" hint="Destinations reachable from this stop (backend requires the destinations array)">
          {destinations.map((d, i) => (
            <div key={i} className="flex gap-1 mb-1">
              <Input value={d.destination_name} onChange={(e) => setDest(i, e.target.value)} placeholder={`Destination ${i + 1} — e.g. Pokhara`} />
              <Button variant="danger" size="sm" onClick={() => removeDest(i)}><Trash2 size={13} /></Button>
            </div>
          ))}
          <Button variant="ghost" size="sm" onClick={addDest}><Plus size={13} /> Add destination</Button>
        </Field>

        <div className="flex justify-between mt-3">
          <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
          <Button onClick={save} loading={saving}>{editing ? 'Save changes' : 'Create bus stop'}</Button>
        </div>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={confirmDelete} title="Delete bus stop?" message={`"${deleting?.name}" and its destinations will be permanently deleted.`} />
    </div>
  );
}
