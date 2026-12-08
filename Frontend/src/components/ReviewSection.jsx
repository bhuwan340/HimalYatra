import { useEffect, useState } from 'react';
import { MessageSquare, Trash2, Pencil, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Stars, RatingPicker } from './ui/Stars.jsx';
import { Button, Textarea } from './ui/primitives.jsx';
import { EmptyState } from './ui/feedback.jsx';
import { ConfirmDialog } from './ui/overlays.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { reviewService } from '../services/reviewService.js';
import { formatDateTime } from '../utils/format.js';

/**
 * Reviews list + form for a hotel or place detail page.
 *
 * Backend v2 makes review READS public (GET /reviews/hotel|place/:id no longer
 * requires a JWT). Guests can read reviews; writing/editing still requires
 * login. On the v1 backend the read call would 401 → the axios interceptor
 * clears the session, so this section simply shows an error state.
 *
 * props: { kind: 'hotel'|'place', entityId, entityName }
 */
export function ReviewSection({ kind, entityId, entityName }) {
  const { isAuthenticated, user } = useAuth();
  const toast = useToast();
  const [reviews, setReviews] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const fetchReviews = async () => {
    setLoading(true);
    setError(null);
    try {
      const res =
        kind === 'hotel' ? await reviewService.getHotelReviews(entityId) : await reviewService.getPlaceReviews(entityId);
      setReviews(res.reviews);
    } catch (err) {
      setError(err?.message || 'Failed to load reviews');
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, entityId]);

  const myId = user?.id;
  const myReview = (reviews || []).find((r) => r.user_id === myId);

  const handleSubmit = async () => {
    if (!rating) return toast.error('Please select a rating');
    setSubmitting(true);
    try {
      if (editing) {
        if (kind === 'hotel') await reviewService.updateHotelReview(editing.review_id, { rating, comment });
        else await reviewService.updatePlaceReview(editing.review_id, { rating, comment });
        toast.success('Review updated');
      } else {
        if (kind === 'hotel') await reviewService.addHotelReview(entityId, { rating, comment });
        else await reviewService.addPlaceReview(entityId, { rating, comment });
        toast.success('Review posted — dhanyabad!');
      }
      setRating(0);
      setComment('');
      setEditing(null);
      await fetchReviews();
    } catch (err) {
      toast.error(err?.message || 'Could not save review');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (review) => {
    setEditing(review);
    setRating(review.rating);
    setComment(review.comment || '');
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      if (kind === 'hotel') await reviewService.deleteHotelReview(deleting.review_id);
      else await reviewService.deletePlaceReview(deleting.review_id);
      toast.success('Review deleted');
      setDeleting(null);
      await fetchReviews();
    } catch (err) {
      toast.error(err?.message || 'Could not delete review');
    }
  };

  return (
    <div className="card card-pad">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <MessageSquare size={20} /> Reviews
        <span className="badge badge-green">{reviews?.length ?? 0}</span>
      </h3>

      {!isAuthenticated ? (
        <div className="notice info" style={{ marginBottom: 16 }}>
          <LogIn size={16} className="n-icon" />
          <div>
            <Link to="/login">Log in</Link> to write a review for {entityName}.
          </div>
        </div>
      ) : myReview && !editing ? (
        <div className="notice info" style={{ marginBottom: 16 }}>
          You already reviewed this {kind === 'hotel' ? 'hotel' : 'place'} — edit or delete it below.
        </div>
      ) : null}

      {/* Review form — only for logged-in users, when not already reviewed (or while editing) */}
      {isAuthenticated && (!myReview || editing) ? (
        <div style={{ background: 'var(--green-50)', borderRadius: 'var(--r-md)', padding: 16, marginBottom: 20 }}>
          <div className="mb-1 text-small" style={{ color: 'var(--green-800)', fontWeight: 500 }}>
            {editing ? 'Edit your review' : 'Share your experience'}
          </div>
          <div className="mb-2">
            <RatingPicker value={rating} onChange={setRating} />
          </div>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="How was your stay / visit? (optional)"
            rows={3}
          />
          <div className="flex gap-1 mt-2">
            <Button onClick={handleSubmit} loading={submitting}>
              {editing ? 'Update review' : 'Post review'}
            </Button>
            {editing ? (
              <Button
                variant="ghost"
                onClick={() => {
                  setEditing(null);
                  setRating(0);
                  setComment('');
                }}
              >
                Cancel
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {loading ? (
        <div className="center-loader">
          <div className="spinner sm" />
        </div>
      ) : null}

      {!loading && error ? <p className="text-muted text-small">{error}</p> : null}

      {!loading && !error && reviews && reviews.length === 0 ? (
        <EmptyState title="No reviews yet" message="Be the first to review this destination." />
      ) : null}

      {!loading && reviews && reviews.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {reviews.map((r) => (
            <div key={r.review_id} style={{ borderBottom: '1px solid var(--line)', paddingBottom: 14 }}>
              <div className="flex justify-between items-center wrap gap-1">
                <div className="flex items-center gap-2">
                  <Stars rating={r.rating} size={13} />
                  <span style={{ fontWeight: 500, fontSize: 14 }}>Reviewer #{r.user_id}</span>
                  <span className="text-small text-muted">{formatDateTime(r.created_at)}</span>
                </div>
                {r.user_id === myId ? (
                  <div className="flex gap-1">
                    <button className="btn btn-ghost btn-sm" onClick={() => startEdit(r)}>
                      <Pencil size={13} /> Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => setDeleting(r)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                ) : null}
              </div>
              {r.comment ? <p className="text-small" style={{ margin: '6px 0 0' }}>{r.comment}</p> : null}
            </div>
          ))}
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete review?"
        message="This will permanently remove your review."
        confirmLabel="Delete"
      />
    </div>
  );
}
