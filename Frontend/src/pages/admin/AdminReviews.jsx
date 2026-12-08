import { useCallback, useEffect, useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { DataTable, Pagination } from '../../components/ui/table.jsx';
import { ConfirmDialog } from '../../components/ui/overlays.jsx';
import { Badge, Button } from '../../components/ui/primitives.jsx';
import { Stars } from '../../components/ui/Stars.jsx';
import { SearchBar } from '../../components/SearchBar.jsx';
import { PageHeader, ErrorState } from '../../components/ui/feedback.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { usePage } from '../../hooks/usePage.js';
import { formatDateTime } from '../../utils/format.js';

/**
 * Admin Reviews — backend v2 added moderation delete:
 * DELETE /admin/reviews/hotel/:id · DELETE /admin/reviews/place/:id
 */
export default function AdminReviews() {
  const toast = useToast();
  const { limit, offset, page, hasMore, setHasMore, next, prev, changeLimit, reset } = usePage(10);

  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    try {
      const rows = await adminService.getReviews(1000, 0);
      setReviews(rows);
      setError(null);
    } catch (err) {
      setError(err?.message || 'Failed to load reviews');
      setReviews([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (!reviews) return [];
    return reviews.filter(
      (r) =>
        (!typeFilter || r.entity_type === typeFilter) &&
        (!ratingFilter || r.rating === Number(ratingFilter)) &&
        (!query ||
          r.entity_name?.toLowerCase().includes(query.toLowerCase()) ||
          r.reviewer_name?.toLowerCase().includes(query.toLowerCase()) ||
          (r.comment || '').toLowerCase().includes(query.toLowerCase()))
    );
  }, [reviews, query, typeFilter, ratingFilter]);

  const paged = useMemo(() => filtered.slice(offset, offset + limit), [filtered, offset, limit]);
  useEffect(() => setHasMore(offset + limit < filtered.length), [filtered, offset, limit, setHasMore]);

  const applyFilter = (setter) => (v) => { setter(v); reset(); };

  const confirmDelete = async () => {
    try {
      await adminService.deleteReview(deleting.entity_type, deleting.id);
      toast.success('Review deleted');
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not delete review');
    }
  };

  const columns = [
    { key: 'entity', label: 'Reviewed', render: (r) => <b>{r.entity_name}</b> },
    { key: 'type', label: 'Type', render: (r) => <Badge tone={r.entity_type === 'hotel' ? 'green' : 'blue'}>{r.entity_type}</Badge> },
    { key: 'rating', label: 'Rating', render: (r) => <Stars rating={r.rating} size={12} /> },
    { key: 'comment', label: 'Comment', render: (r) => (r.comment ? <span style={{ maxWidth: 280, display: 'inline-block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', verticalAlign: 'bottom' }}>{r.comment}</span> : '—') },
    { key: 'reviewer_name', label: 'Reviewer' },
    { key: 'created_at', label: 'Date', render: (r) => formatDateTime(r.created_at) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="actions">
          <Button variant="danger" size="sm" title="Delete" onClick={() => setDeleting(r)}><Trash2 size={14} /></Button>
        </div>
      ),
    },
  ];

  return (
    <div className="fade-in">
      <PageHeader title="Reviews" subtitle={`${filtered.length} review(s) — moderation delete enabled (v2)`} />

      <div className="toolbar">
        <div className="toolbar-search"><SearchBar placeholder="Search entity, reviewer or comment…" onSearch={applyFilter(setQuery)} /></div>
        <div className="toolbar-actions">
          <select className="select" value={typeFilter} onChange={(e) => applyFilter(setTypeFilter)(e.target.value)} style={{ width: 130 }}>
            <option value="">All types</option>
            <option value="hotel">hotel</option>
            <option value="place">place</option>
          </select>
          <select className="select" value={ratingFilter} onChange={(e) => applyFilter(setRatingFilter)(e.target.value)} style={{ width: 110 }}>
            <option value="">All ratings</option>
            {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} star{r > 1 ? 's' : ''}</option>)}
          </select>
          <select className="select" value={limit} onChange={(e) => changeLimit(Number(e.target.value))} style={{ width: 110 }}>
            {[10, 20, 50].map((s) => <option key={s} value={s}>{s} / page</option>)}
          </select>
        </div>
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {reviews ? <DataTable columns={columns} rows={paged} rowKey={(r) => `${r.entity_type}-${r.id}`} /> : null}
      <Pagination page={page} hasMore={hasMore} onPrev={prev} onNext={() => next(paged.length)} info={`${filtered.length} total · page ${page}`} />

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={confirmDelete} title="Delete review?" message={`Review of "${deleting?.entity_name}" by ${deleting?.reviewer_name} will be permanently removed.`} />
    </div>
  );
}
