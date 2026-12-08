import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, ImagePlus } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { DataTable, Pagination } from '../../components/ui/table.jsx';
import { Modal, ConfirmDialog } from '../../components/ui/overlays.jsx';
import { Button, Field, Input, Select, Textarea, Badge } from '../../components/ui/primitives.jsx';
import { SearchBar } from '../../components/SearchBar.jsx';
import { ImageUpload } from '../../components/ImageUpload.jsx';
import { PageHeader, ErrorState, Notice } from '../../components/ui/feedback.jsx';
import { EntityThumb } from '../../components/EntityCard.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { usePage } from '../../hooks/usePage.js';
import { NEPAL_CITIES, PLACE_CATEGORIES } from '../../utils/constants.js';

const EMPTY = { name: '', city: '', address: '', latitude: '', longitude: '', description: '', rating: '', category: '' };

/** Places CRUD — same pattern as hotels (multipart create with images). */
export default function AdminPlaces() {
  const toast = useToast();
  const { limit, offset, page, hasMore, setHasMore, next, prev, changeLimit, reset } = usePage(10);

  const [places, setPlaces] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formErrors, setFormErrors] = useState({});
  const [images, setImages] = useState([]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [imgTarget, setImgTarget] = useState(null);
  const [imgFiles, setImgFiles] = useState([]);
  const [imgSaving, setImgSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const rows = await adminService.getPlaces(1000, 0);
      setPlaces(rows);
      setError(null);
    } catch (err) {
      setError(err?.message || 'Failed to load places');
      setPlaces([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  const filtered = useMemo(() => {
    if (!places) return [];
    let rows = places.filter((p) => !query || p.name?.toLowerCase().includes(query.toLowerCase()) || p.city?.toLowerCase().includes(query.toLowerCase()));
    if (sortKey) {
      rows = [...rows].sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        if (av == null && bv == null) return 0;
        if (av == null) return 1;
        if (bv == null) return -1;
        const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }
    return rows;
  }, [places, query, sortKey, sortDir]);

  const paged = useMemo(() => filtered.slice(offset, offset + limit), [filtered, offset, limit]);
  useEffect(() => setHasMore(offset + limit < filtered.length), [filtered, offset, limit, setHasMore]);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setFormErrors({}); setImages([]); setFormOpen(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || '', city: p.city || '', address: p.address || '', latitude: p.latitude ?? '',
      longitude: p.longitude ?? '', description: p.description || '', rating: p.rating ?? '', category: p.category || '',
    });
    setFormErrors({});
    setImages([]);
    setFormOpen(true);
  };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.city.trim()) errs.city = 'City is required';
    setFormErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const payload = {
        ...form,
        latitude: form.latitude === '' ? null : Number(form.latitude),
        longitude: form.longitude === '' ? null : Number(form.longitude),
        rating: form.rating === '' ? 0 : Number(form.rating),
      };
      if (editing) {
        await adminService.updatePlace(editing.place_id, payload);
        toast.success('Place updated');
      } else {
        const res = await adminService.addPlace(payload, images);
        toast.success(`Place #${res.place_id} created with ${res.images?.length || 0} image(s)`);
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not save place');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await adminService.deletePlace(deleting.place_id);
      toast.success('Place deleted');
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not delete place');
    }
  };

  const uploadImages = async () => {
    setImgSaving(true);
    try {
      await adminService.addPlaceImages(imgTarget.place_id, imgFiles);
      toast.success('Images uploaded');
      setImgFiles([]);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Upload failed');
    } finally {
      setImgSaving(false);
    }
  };

  const deleteImage = async (image) => {
    try {
      await adminService.deletePlaceImage(imgTarget.place_id, image.image_id);
      toast.success('Image deleted');
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not delete image');
    }
  };

  const columns = [
    { key: 'thumb', label: '', render: (p) => <EntityThumb entity={p} kind="place" /> },
    { key: 'name', label: 'Name', sortable: true, render: (p) => <b>{p.name}</b> },
    { key: 'city', label: 'City', sortable: true },
    { key: 'category', label: 'Category', render: (p) => (p.category ? <Badge tone="blue">{p.category}</Badge> : '—') },
    { key: 'rating', label: 'Rating', sortable: true, render: (p) => (p.rating != null ? Number(p.rating).toFixed(1) : '—') },
    {
      key: 'actions', label: 'Actions', render: (p) => (
        <div className="actions">
          <Button variant="ghost" size="sm" title="Images" onClick={() => setImgTarget(p)}><ImagePlus size={14} /></Button>
          <Button variant="ghost" size="sm" title="Edit" onClick={() => openEdit(p)}><Pencil size={14} /></Button>
          <Button variant="danger" size="sm" title="Delete" onClick={() => setDeleting(p)}><Trash2 size={14} /></Button>
        </div>
      ),
    },
  ];

  return (
    <div className="fade-in">
      <PageHeader title="Places" subtitle={`${filtered.length} place(s) in the database`} actions={<Button onClick={openCreate}><Plus size={15} /> Add place</Button>} />

      <div className="toolbar">
        <div className="toolbar-search"><SearchBar placeholder="Search by name or city…" onSearch={setQuery} /></div>
        <div className="toolbar-actions">
          <select className="select" value={limit} onChange={(e) => changeLimit(Number(e.target.value))} style={{ width: 110 }}>
            {[10, 20, 50].map((s) => <option key={s} value={s}>{s} / page</option>)}
          </select>
        </div>
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {places ? <DataTable columns={columns} rows={paged} rowKey={(p) => p.place_id} onSort={toggleSort} sortKey={sortKey} sortDir={sortDir} /> : null}
      <Pagination page={page} hasMore={hasMore} onPrev={prev} onNext={() => next(paged.length)} info={`${filtered.length} total · page ${page}`} />

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? `Edit place #${editing.place_id}` : 'Add place'} size="lg">
        <div className="input-group">
          <Field label="Name" required error={formErrors.name}><Input value={form.name} onChange={set('name')} error={formErrors.name} /></Field>
          <Field label="City" required error={formErrors.city}><Input value={form.city} onChange={set('city')} error={formErrors.city} list="city-list" /></Field>
        </div>
        <datalist id="city-list">{NEPAL_CITIES.map((c) => <option key={c} value={c} />)}</datalist>
        <div className="input-group">
          <Field label="Address"><Input value={form.address} onChange={set('address')} /></Field>
          <Field label="Category">
            <Select value={form.category} onChange={set('category')}>
              <option value="">—</option>
              {PLACE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </Field>
        </div>
        <div className="input-group">
          <Field label="Latitude"><Input type="number" step="any" value={form.latitude} onChange={set('latitude')} /></Field>
          <Field label="Longitude"><Input type="number" step="any" value={form.longitude} onChange={set('longitude')} /></Field>
          <Field label="Rating (0–5)"><Input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={set('rating')} /></Field>
        </div>
        <Field label="Description"><Textarea value={form.description} onChange={set('description')} rows={4} /></Field>

        {!editing ? (
          <Field label="Images (up to 5)"><ImageUpload value={images} onChange={setImages} /></Field>
        ) : (
          <Notice tone="info">Images are managed from the image gallery button in the table.</Notice>
        )}

        <div className="flex justify-between mt-3">
          <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
          <Button onClick={save} loading={saving}>{editing ? 'Save changes' : 'Create place'}</Button>
        </div>
      </Modal>

      <Modal open={Boolean(imgTarget)} onClose={() => { setImgTarget(null); setImgFiles([]); }} title={`Images — ${imgTarget?.name || ''}`}>
        {imgTarget?.images?.length ? (
          <div className="img-manager mb-2">
            {imgTarget.images.map((img) => (
              <div key={img.image_id} className="im-item">
                <img src={img.image_url} alt="" />
                <button className="im-del" onClick={() => deleteImage(img)} title="Delete image"><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        ) : <p className="text-muted text-small">No images yet.</p>}
        <Field label="Add more images"><ImageUpload value={imgFiles} onChange={setImgFiles} /></Field>
        <div className="flex justify-between mt-3">
          <Button variant="ghost" onClick={() => setImgTarget(null)}>Close</Button>
          <Button onClick={uploadImages} loading={imgSaving} disabled={!imgFiles.length}><ImagePlus size={15} /> Upload</Button>
        </div>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={confirmDelete} title="Delete place?" message={`"${deleting?.name}" and all its images will be permanently deleted.`} />
    </div>
  );
}
