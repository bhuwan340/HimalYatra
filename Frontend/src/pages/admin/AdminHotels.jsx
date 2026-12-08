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
import { NEPAL_CITIES, HOTEL_CATEGORIES, PRICE_CATEGORIES } from '../../utils/constants.js';
import { formatNPR } from '../../utils/format.js';

const EMPTY = {
  name: '', city: '', address: '', contact: '', latitude: '', longitude: '',
  description: '', website: '', hotel_category: '', price_category: '',
  min_price: '', max_price: '', rating: '',
};

/** Hotels CRUD — create (multipart+images), read, update (JSON), delete, image add/delete. */
export default function AdminHotels() {
  const toast = useToast();
  const { limit, offset, page, hasMore, setHasMore, next, prev, changeLimit, reset } = usePage(10);

  const [hotels, setHotels] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); // hotel object or null (create)
  const [form, setForm] = useState(EMPTY);
  const [formErrors, setFormErrors] = useState({});
  const [images, setImages] = useState([]); // new files
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [imgTarget, setImgTarget] = useState(null); // hotel to manage images for
  const [imgFiles, setImgFiles] = useState([]);
  const [imgSaving, setImgSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const rows = await adminService.getHotels();
      setHotels(rows);
      setError(null);
    } catch (err) {
      setError(err?.message || 'Failed to load hotels');
      setHotels([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filtered = useMemo(() => {
    if (!hotels) return [];
    let rows = hotels.filter(
      (h) =>
        !query ||
        h.name?.toLowerCase().includes(query.toLowerCase()) ||
        h.city?.toLowerCase().includes(query.toLowerCase())
    );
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
  }, [hotels, query, sortKey, sortDir]);

  const paged = useMemo(() => filtered.slice(offset, offset + limit), [filtered, offset, limit]);
  useEffect(() => setHasMore(offset + limit < filtered.length), [filtered, offset, limit, setHasMore]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormErrors({});
    setImages([]);
    setFormOpen(true);
  };

  const openEdit = (hotel) => {
    setEditing(hotel);
    setForm({
      name: hotel.name || '', city: hotel.city || '', address: hotel.address || '', contact: hotel.contact || '',
      latitude: hotel.latitude ?? '', longitude: hotel.longitude ?? '', description: hotel.description || '',
      website: hotel.website || '', hotel_category: hotel.hotel_category || '', price_category: hotel.price_category || '',
      min_price: hotel.min_price ?? '', max_price: hotel.max_price ?? '', rating: hotel.rating ?? '',
    });
    setFormErrors({});
    setImages([]);
    setFormOpen(true);
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.city.trim()) errs.city = 'City is required';
    return errs;
  };

  const save = async () => {
    const errs = validate();
    setFormErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      if (editing) {
        await adminService.updateHotel(editing.hotel_id, {
          ...form,
          latitude: form.latitude === '' ? null : Number(form.latitude),
          longitude: form.longitude === '' ? null : Number(form.longitude),
          min_price: form.min_price === '' ? null : Number(form.min_price),
          max_price: form.max_price === '' ? null : Number(form.max_price),
          rating: form.rating === '' ? 0 : Number(form.rating),
        });
        toast.success('Hotel updated');
      } else {
        const res = await adminService.addHotel(
          {
            ...form,
            latitude: form.latitude === '' ? null : Number(form.latitude),
            longitude: form.longitude === '' ? null : Number(form.longitude),
            min_price: form.min_price === '' ? null : Number(form.min_price),
            max_price: form.max_price === '' ? null : Number(form.max_price),
            rating: form.rating === '' ? 0 : Number(form.rating),
          },
          images
        );
        toast.success(`Hotel #${res.hotel_id} created with ${res.images?.length || 0} image(s)`);
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not save hotel');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await adminService.deleteHotel(deleting.hotel_id);
      toast.success('Hotel deleted');
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not delete hotel');
    }
  };

  const uploadImages = async () => {
    if (!imgFiles.length) return;
    setImgSaving(true);
    try {
      await adminService.addHotelImages(imgTarget.hotel_id, imgFiles);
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
      await adminService.deleteHotelImage(imgTarget.hotel_id, image.image_id);
      toast.success('Image deleted');
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not delete image');
    }
  };

  const columns = [
    { key: 'thumb', label: '', render: (h) => <EntityThumb entity={h} kind="hotel" /> },
    { key: 'name', label: 'Name', sortable: true, render: (h) => <b>{h.name}</b> },
    { key: 'city', label: 'City', sortable: true },
    { key: 'hotel_category', label: 'Category', render: (h) => (h.hotel_category ? <Badge tone="green">{h.hotel_category}</Badge> : '—') },
    { key: 'price_category', label: 'Price', render: (h) => (h.price_category ? <Badge tone="marigold">{h.price_category}</Badge> : '—') },
    { key: 'min_price', label: 'Range (NPR)', sortable: true, render: (h) => (h.min_price != null ? `${formatNPR(h.min_price)}–${h.max_price ? formatNPR(h.max_price) : '—'}` : '—') },
    { key: 'rating', label: 'Rating', sortable: true, render: (h) => (h.rating != null ? Number(h.rating).toFixed(1) : '—') },
    {
      key: 'actions',
      label: 'Actions',
      render: (h) => (
        <div className="actions">
          <Button variant="ghost" size="sm" title="Images" onClick={() => setImgTarget(h)}><ImagePlus size={14} /></Button>
          <Button variant="ghost" size="sm" title="Edit" onClick={() => openEdit(h)}><Pencil size={14} /></Button>
          <Button variant="danger" size="sm" title="Delete" onClick={() => setDeleting(h)}><Trash2 size={14} /></Button>
        </div>
      ),
    },
  ];

  return (
    <div className="fade-in">
      <PageHeader
        title="Hotels"
        subtitle={`${filtered.length} hotel(s) — search & sort client-side (admin list endpoint has no filters)`}
        actions={<Button onClick={openCreate}><Plus size={15} /> Add hotel</Button>}
      />

      <div className="toolbar">
        <div className="toolbar-search">
          <SearchBar placeholder="Search by name or city…" onSearch={setQuery} />
        </div>
        <div className="toolbar-actions">
          <select className="select" value={limit} onChange={(e) => { changeLimit(Number(e.target.value)); }} style={{ width: 110 }}>
            {[10, 20, 50].map((s) => <option key={s} value={s}>{s} / page</option>)}
          </select>
        </div>
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {hotels ? (
        <DataTable columns={columns} rows={paged} rowKey={(h) => h.hotel_id} onSort={toggleSort} sortKey={sortKey} sortDir={sortDir} loading={false} />
      ) : null}
      <Pagination page={page} hasMore={hasMore} onPrev={() => { prev(); }} onNext={() => next(paged.length)} info={`${filtered.length} total · page ${page}`} />

      {/* Create / edit modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? `Edit hotel #${editing.hotel_id}` : 'Add hotel'} size="lg">
        <div className="input-group">
          <Field label="Name" required error={formErrors.name}>
            <Input value={form.name} onChange={set('name')} error={formErrors.name} />
          </Field>
          <Field label="City" required error={formErrors.city}>
            <Input value={form.city} onChange={set('city')} error={formErrors.city} list="city-list" />
          </Field>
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
        <div className="input-group">
          <Field label="Hotel category">
            <Select value={form.hotel_category} onChange={set('hotel_category')}>
              <option value="">—</option>
              {HOTEL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Price category">
            <Select value={form.price_category} onChange={set('price_category')}>
              <option value="">—</option>
              {PRICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </Field>
        </div>
        <div className="input-group">
          <Field label="Min price (NPR)"><Input type="number" min="0" value={form.min_price} onChange={set('min_price')} /></Field>
          <Field label="Max price (NPR)"><Input type="number" min="0" value={form.max_price} onChange={set('max_price')} /></Field>
          <Field label="Rating (0–5)"><Input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={set('rating')} /></Field>
        </div>
        <Field label="Website"><Input type="url" value={form.website} onChange={set('website')} placeholder="https://…" /></Field>
        <Field label="Description"><Textarea value={form.description} onChange={set('description')} rows={4} /></Field>

        {!editing ? (
          <Field label="Images (up to 5)" hint="Uploaded to Cloudinary by the backend">
            <ImageUpload value={images} onChange={setImages} />
          </Field>
        ) : (
          <Notice tone="info">
            Images are managed from the image gallery button (🖼) in the table — the update endpoint accepts JSON fields only.
          </Notice>
        )}

        <div className="flex justify-between mt-3">
          <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
          <Button onClick={save} loading={saving}>{editing ? 'Save changes' : 'Create hotel'}</Button>
        </div>
      </Modal>

      {/* Image manager modal */}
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
        ) : (
          <p className="text-muted text-small">No images yet.</p>
        )}
        <Field label="Add more images (up to 5)">
          <ImageUpload value={imgFiles} onChange={setImgFiles} />
        </Field>
        <div className="flex justify-between mt-3">
          <Button variant="ghost" onClick={() => setImgTarget(null)}>Close</Button>
          <Button onClick={uploadImages} loading={imgSaving} disabled={!imgFiles.length}><ImagePlus size={15} /> Upload</Button>
        </div>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={confirmDelete} title="Delete hotel?" message={`"${deleting?.name}" and all its images will be permanently deleted.`} />
    </div>
  );
}
