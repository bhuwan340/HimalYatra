import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, ArrowLeft } from 'lucide-react';
import { placeService } from '../../services/placeService.js';
import { ImageGallery } from '../../components/ImageGallery.jsx';
import { ReviewSection } from '../../components/ReviewSection.jsx';
import { Stars } from '../../components/ui/Stars.jsx';
import { Badge } from '../../components/ui/primitives.jsx';
import { SkeletonLines, ErrorState } from '../../components/ui/feedback.jsx';
import MapView from '../../maps/MapView.jsx';

export default function PlaceDetail() {
  const { place_id } = useParams();
  const [place, setPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    placeService
      .getById(place_id)
      .then((p) => !cancelled && setPlace(p))
      .catch((err) => !cancelled && setError(err?.message || 'Failed to load place'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [place_id]);

  if (loading) {
    return (
      <div className="container section-pad">
        <SkeletonLines lines={3} />
        <div className="skeleton" style={{ height: 340, marginTop: 16, borderRadius: 'var(--r-lg)' }} />
      </div>
    );
  }

  if (error || !place) {
    return (
      <div className="container section-pad">
        <ErrorState message={error || 'Place not found'} />
        <Link to="/places" className="btn btn-outline mt-2"><ArrowLeft size={14} /> Back to places</Link>
      </div>
    );
  }

  const hasCoords = place.latitude != null && place.longitude != null;

  return (
    <div className="container section-pad fade-in">
      <Link to="/places" className="btn btn-ghost btn-sm mb-2"><ArrowLeft size={14} /> All places</Link>

      <div className="detail-grid">
        <div>
          <ImageGallery images={place.images} name={place.name} />
          <div style={{ marginTop: 20 }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              {place.name}
              {place.rating != null ? <Stars rating={place.rating} size={16} showValue /> : null}
            </h2>
            <div className="mb-2">
              {place.category ? <Badge tone="blue">{place.category}</Badge> : null}
            </div>
            {place.description ? <p>{place.description}</p> : <p className="text-muted">No description available.</p>}

            {hasCoords ? (
              <div className="mt-3">
                <h3>Location</h3>
                <MapView hotels={[]} places={[{ ...place, name: place.name }]} busStops={[]} height={320} showNavigation={false} />
              </div>
            ) : null}

            <div className="mt-4">
              <ReviewSection kind="place" entityId={place.place_id} entityName={place.name} />
            </div>
          </div>
        </div>

        <aside className="detail-side">
          <div className="card card-pad">
            <h3>Details</h3>
            <div className="info-row"><MapPin size={15} className="ir-icon" /><span><b>Location:</b> {place.address || '—'}, {place.city || '—'}</span></div>
            {hasCoords ? (
              <div className="info-row"><MapPin size={15} className="ir-icon" /><span><b>Coordinates:</b> {Number(place.latitude).toFixed(4)}, {Number(place.longitude).toFixed(4)}</span></div>
            ) : null}
          </div>

          <div className="card card-pad" style={{ background: 'var(--green-50)' }}>
            <h4 style={{ color: 'var(--green-800)' }}>Add to your plan</h4>
            <p className="text-small" style={{ marginBottom: 12 }}>
              Include this place in your travel itinerary with a click.
            </p>
            <Link to="/plans" className="btn btn-primary btn-sm btn-block">Plan a trip</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
