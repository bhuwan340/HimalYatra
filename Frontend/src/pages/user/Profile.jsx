import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, KeyRound, Pencil, Trash2, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { reviewService } from '../../services/reviewService.js';
import { Button, Field, Input } from '../../components/ui/primitives.jsx';
import { Stars, RatingPicker } from '../../components/ui/Stars.jsx';
import { Modal, ConfirmDialog } from '../../components/ui/overlays.jsx';
import { PageHeader, EmptyState, SkeletonLines, Notice } from '../../components/ui/feedback.jsx';
import { formatDateTime } from '../../utils/format.js';

/** Profile — edit email/country (PUT /user/profile/) + my reviews (GET /reviews/me). */
export default function Profile() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState(user?.email || '');
  const [country, setCountry] = useState(user?.country || '');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [reviews, setReviews] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 0, comment: '' });
  const [reviewBusy, setReviewBusy] = useState(false);

  const loadReviews = async () => {
    try {
      const res = await reviewService.getMine(50, 0);
      setReviews(res.reviews);
    } catch (err) {
      toast.error(err?.message || 'Failed to load reviews');
      setReviews([]);
    }
  };

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!email) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Enter a valid email';
    if (!country.trim()) errs.country = 'Country is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await updateProfile({ email: email.trim(), country: country.trim() });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err?.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (r) => {
    setEditing(r);
    setReviewForm({ rating: r.rating, comment: r.comment || '' });
  };

  const saveReview = async () => {
    if (reviewForm.rating < 1 || reviewForm.rating > 5) return toast.error('Rating must be between 1 and 5');
    setReviewBusy(true);
    try {
      const update =
        editing.review_type === 'hotel'
          ? reviewService.updateHotelReview(editing.review_id, reviewForm)
          : reviewService.updatePlaceReview(editing.review_id, reviewForm);
      await update;
      toast.success('Review updated');
      setEditing(null);
      await loadReviews();
    } catch (err) {
      toast.error(err?.message || 'Could not update review');
    } finally {
      setReviewBusy(false);
    }
  };

  const deleteReview = async () => {
    try {
      if (deleting.review_type === 'hotel') await reviewService.deleteHotelReview(deleting.review_id);
      else await reviewService.deletePlaceReview(deleting.review_id);
      toast.success('Review deleted');
      setDeleting(null);
      await loadReviews();
    } catch (err) {
      toast.error(err?.message || 'Could not delete review');
    }
  };

  return (
    <div className="container section-pad fade-in">
      <PageHeader title={`Namaste, ${user?.name || 'traveller'}! 🙏`} subtitle="Manage your account and reviews" />

      <div className="detail-grid">
        {/* ── Account ─────────────────────────────────────────────── */}
        <div className="card card-pad">
          <h3>Account details</h3>
          <p className="text-muted text-small mb-2">Email and country are the only editable fields the backend exposes (PUT /user/profile/).</p>
          <form onSubmit={saveProfile} noValidate>
            <Field label="Name">
              <Input value={user?.name || ''} disabled />
              <div className="field-hint">Name cannot be changed via the API.</div>
            </Field>
            <Field label="Email" required error={errors.email}>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
            </Field>
            <Field label="Country" required error={errors.country}>
              <Input value={country} onChange={(e) => setCountry(e.target.value)} error={errors.country} />
            </Field>
            <Button type="submit" loading={saving}>
              <Save size={15} /> Save changes
            </Button>
          </form>

          <hr className="divider" />
          <h4>Security</h4>
          <Link to="/forgot-password" className="btn btn-outline btn-sm">
            <KeyRound size={14} /> Change password (via email OTP)
          </Link>
        </div>

        {/* ── My reviews ──────────────────────────────────────────── */}
        <div>
          <div className="card card-pad">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MessageSquare size={19} /> My reviews
            </h3>
            {!reviews ? (
              <SkeletonLines lines={4} />
            ) : reviews.length === 0 ? (
              <EmptyState title="No reviews yet" message="Review hotels and places you've visited — they appear here." />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {reviews.map((r) => (
                  <div key={`${r.review_type}-${r.review_id}`} style={{ border: '1px solid var(--line)', borderRadius: 'var(--r-md)', padding: 14 }}>
                    <div className="flex justify-between items-center wrap gap-1">
                      <div>
                        <b style={{ color: 'var(--green-900)', fontSize: 14 }}>
                          {r.resource_name}
                          <span className="badge badge-neutral" style={{ marginLeft: 8 }}>{r.review_type}</span>
                        </b>
                        <div className="flex items-center gap-2 mt-1">
                          <Stars rating={r.rating} size={12} />
                          <span className="text-small text-muted">{formatDateTime(r.created_at)}</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => startEdit(r)}><Pencil size={13} /></Button>
                        <Button variant="danger" size="sm" onClick={() => setDeleting(r)}><Trash2 size={13} /></Button>
                      </div>
                    </div>
                    {r.comment ? <p className="text-small" style={{ margin: '8px 0 0' }}>{r.comment}</p> : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit review modal */}
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit review">
        <Field label="Rating (1–5)">
          <RatingPicker value={reviewForm.rating} onChange={(rating) => setReviewForm((f) => ({ ...f, rating }))} />
        </Field>
        <Field label="Comment">
          <Input as="textarea" className="textarea" value={reviewForm.comment} onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))} placeholder="Optional comment" />
        </Field>
        <div className="flex justify-between mt-3">
          <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
          <Button onClick={saveReview} loading={reviewBusy}>Save review</Button>
        </div>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={deleteReview} title="Delete review?" message="This will permanently remove your review." />
    </div>
  );
}
