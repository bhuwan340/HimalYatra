import { Navigation, Phone, Star } from 'lucide-react';
import { Stars } from '../components/ui/Stars.jsx';
import { formatNPR } from '../utils/format.js';

/**
 * Popup card designs from the uploaded maps.zip (components/mapscomponent.css
 * "card" style), themed with the project tokens and an added Navigate button.
 * Each card exposes `onNavigate` so the map can start live navigation.
 */

/* ── Place popup: image + name + address + rating ──────────────────────── */
export function PlacePopup({ place, onNavigate }) {
  const img = place.images?.[0]?.image_url;
  return (
    <div className="map-card">
      {img ? (
        <img className="mc-img" src={img} alt={place.name} />
      ) : (
        <div className="mc-img mc-img-fallback">📍</div>
      )}
      <div className="mc-main">
        <b className="mc-title">{place.name}</b>
        <span className="mc-meta">{place.address || place.city || ''}</span>
        <span className="mc-rating">
          {place.rating != null ? <Stars rating={place.rating} size={11} /> : null}
          {place.category ? <em>{place.category}</em> : null}
        </span>
        <PopupActions onNavigate={() => onNavigate?.(place)} />
      </div>
    </div>
  );
}

/* ── Hotel popup: image + name + address + rating + actions ────────────── */
export function HotelPopup({ hotel, onNavigate, onDetails }) {
  const img = hotel.images?.[0]?.image_url;
  return (
    <div className="map-card">
      {img ? <img className="mc-img" src={img} alt={hotel.name} /> : <div className="mc-img mc-img-fallback">🛏</div>}
      <div className="mc-main">
        <b className="mc-title">{hotel.name}</b>
        <span className="mc-meta">{hotel.address || hotel.city || ''}</span>
        <span className="mc-rating">
          {hotel.rating != null ? <Stars rating={hotel.rating} size={11} /> : null}
          {hotel.min_price != null ? <em>{formatNPR(hotel.min_price)}/night</em> : null}
        </span>
        <div className="mc-actions">
          <button type="button" className="mc-btn mc-btn-nav" onClick={() => onNavigate?.(hotel)}>
            <Navigation size={12} /> Navigate
          </button>
          {onDetails ? (
            <button type="button" className="mc-btn" onClick={onDetails}>
              View Details
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ── Bus stop popup: bus icon + name + phone (their design) ────────────── */
export function BusStopPopup({ busStop, onNavigate }) {
  return (
    <div className="map-card map-card-bus">
      <div className="mc-row">
        <span className="mc-bus-icon">🚌</span>
        <div>
          <b className="mc-title">{busStop.name}</b>
          <span className="mc-meta">{busStop.city || ''}</span>
        </div>
      </div>
      <div className="mc-row">
        <Phone size={14} className="mc-phone" />
        <span className="mc-meta">{busStop.contact || '—'}</span>
      </div>
      <PopupActions onNavigate={() => onNavigate?.(busStop)} />
    </div>
  );
}

function PopupActions({ onNavigate }) {
  return onNavigate ? (
    <div className="mc-actions">
      <button type="button" className="mc-btn mc-btn-nav" onClick={onNavigate}>
        <Navigation size={12} /> Navigate here
      </button>
    </div>
  ) : null;
}
