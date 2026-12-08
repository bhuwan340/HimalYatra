import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Phone, Globe, Wallet, ArrowLeft } from 'lucide-react';
import { hotelService } from '../../services/hotelService.js';
import { ImageGallery } from '../../components/ImageGallery.jsx';
import { ReviewSection } from '../../components/ReviewSection.jsx';
import { Stars } from '../../components/ui/Stars.jsx';
import { Badge } from '../../components/ui/primitives.jsx';
import { SkeletonLines, ErrorState } from '../../components/ui/feedback.jsx';
import MapView from '../../maps/MapView.jsx';
import { formatNPR } from '../../utils/format.js';

export default function HotelDetail() {
  const { hotel_id } = useParams();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    hotelService
      .getById(hotel_id)
      .then((h) => {
        if (!cancelled) setHotel(h);
      })
      .catch((err) => !cancelled && setError(err?.message || 'Failed to load hotel'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [hotel_id]);

  if (loading) {
    return (
      <div className="container section-pad">
        <SkeletonLines lines={3} />
        <div className="skeleton" style={{ height: 340, marginTop: 16, borderRadius: 'var(--r-lg)' }} />
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="container section-pad">
        <ErrorState message={error || 'Hotel not found'} />
        <Link to="/hotels" className="btn btn-outline mt-2"><ArrowLeft size={14} /> Back to hotels</Link>
      </div>
    );
  }

  const hasCoords = hotel.latitude != null && hotel.longitude != null;

  return (
    <div className="container section-pad fade-in">
      <Link to="/hotels" className="btn btn-ghost btn-sm mb-2"><ArrowLeft size={14} /> All hotels</Link>

      <div className="detail-grid">
        <div>
          <ImageGallery images={hotel.images} name={hotel.name} />
          <div style={{ marginTop: 20 }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              {hotel.name}
              {hotel.rating != null ? <Stars rating={hotel.rating} size={16} showValue /> : null}
            </h2>
            <div className="flex wrap gap-1 mb-2">
              {hotel.hotel_category ? <Badge tone="green">{hotel.hotel_category}</Badge> : null}
              {hotel.price_category ? <Badge tone="marigold">{hotel.price_category}</Badge> : null}
            </div>
            {hotel.description ? <p>{hotel.description}</p> : <p className="text-muted">No description available.</p>}

            {hasCoords ? (
              <div className="mt-3">
                <h3>Location</h3>
                <MapView
                  hotels={[{ ...hotel, name: hotel.name }]}
                  places={[]}
                  busStops={[]}
                  height={320}
                  showNavigation={false}
                />
              </div>
            ) : null}

            <div className="mt-4">
              <ReviewSection kind="hotel" entityId={hotel.hotel_id} entityName={hotel.name} />
            </div>
          </div>
        </div>

        <aside className="detail-side">
          <div className="card card-pad">
            <h3>Details</h3>
            <div className="info-row"><MapPin size={15} className="ir-icon" /><span><b>Address:</b> {hotel.address || '—'}, {hotel.city || '—'}</span></div>
            <div className="info-row"><Phone size={15} className="ir-icon" /><span><b>Contact:</b> {hotel.contact || '—'}</span></div>
            {hotel.website ? (
              <div className="info-row"><Globe size={15} className="ir-icon" /><span><b>Website:</b> <a href={hotel.website} target="_blank" rel="noreferrer">{hotel.website.replace(/^https?:\/\//, '')}</a></span></div>
            ) : null}
            <div className="info-row"><Wallet size={15} className="ir-icon" /><span><b>Price range:</b> {hotel.min_price != null ? `${formatNPR(hotel.min_price)} – ${hotel.max_price ? formatNPR(hotel.max_price) : '—'}` : '—'} / night</span></div>
            {hasCoords ? (
              <div className="info-row"><MapPin size={15} className="ir-icon" /><span><b>Coordinates:</b> {Number(hotel.latitude).toFixed(4)}, {Number(hotel.longitude).toFixed(4)}</span></div>
            ) : null}
          </div>

          <div className="card card-pad" style={{ background: 'var(--green-50)' }}>
            <h4 style={{ color: 'var(--green-800)' }}>Planning a trip?</h4>
            <p className="text-small" style={{ marginBottom: 12 }}>
              Add this hotel to your travel plan and see the full route on the map.
            </p>
            <Link to="/plans" className="btn btn-primary btn-sm btn-block">Plan a trip</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
