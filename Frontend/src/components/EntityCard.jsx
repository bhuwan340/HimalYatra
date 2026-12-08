import { Link } from 'react-router-dom';
import { MapPin, Building2, Landmark, Bus } from 'lucide-react';
import { Stars } from './ui/Stars.jsx';
import { Badge } from './ui/primitives.jsx';
import { formatNPR } from '../utils/format.js';

function thumb(entity) {
  const img = entity?.images?.[0]?.image_url;
  const icon = <Building2 size={34} strokeWidth={1.3} />;
  return img ? <img src={img} alt={entity?.name || ''} loading="lazy" /> : <div className="fallback">{icon}</div>;
}

/**
 * Generic listing card for hotels / places / bus stops.
 * `to` is the detail route; `meta` extra chips; `footer` custom actions.
 */
export function EntityCard({ entity, to, kind = 'hotel', footer }) {
  const isHotel = kind === 'hotel';
  const isPlace = kind === 'place';

  const priceLine =
    isHotel && (entity?.min_price != null || entity?.max_price != null) ? (
      <div className="price">
        {formatNPR(entity.min_price)}
        {entity.max_price ? ` – ${formatNPR(entity.max_price)}` : ''} <span className="text-small text-muted">/ night</span>
      </div>
    ) : null;

  const isLink = to && to !== '#';
  const CardHead = isLink ? Link : 'div';

  return (
    <div className="card entity-card fade-in">
      <CardHead to={isLink ? to : undefined} className="thumb" style={{ display: 'block' }}>
        {thumb(entity)}
      </CardHead>
      <div className="card-body">
        <CardHead to={isLink ? to : undefined} className="link-card">
          <h3 className="title">{entity?.name}</h3>
        </CardHead>
        <div className="meta">
          <MapPin size={13} />
          {entity?.city || '—'}
          {entity?.rating != null ? <Stars rating={entity.rating} size={12} /> : null}
        </div>
        {entity?.description ? <p className="desc">{entity.description}</p> : null}
        <div className="flex wrap gap-1">
          {isHotel && entity?.hotel_category ? <Badge tone="green">{entity.hotel_category}</Badge> : null}
          {isHotel && entity?.price_category ? <Badge tone="marigold">{entity.price_category}</Badge> : null}
          {isPlace && entity?.category ? <Badge tone="blue">{entity.category}</Badge> : null}
          {kind === 'bus' && entity?.destinations?.length ? (
            <Badge tone="neutral">{entity.destinations.length} destination{entity.destinations.length > 1 ? 's' : ''}</Badge>
          ) : null}
        </div>
        {priceLine}
        {footer ? <div className="foot">{footer}</div> : null}
      </div>
    </div>
  );
}

/** Compact row used inside tables / admin lists. */
export function EntityThumb({ entity, kind = 'hotel' }) {
  const Icon = kind === 'place' ? Landmark : kind === 'bus' ? Bus : Building2;
  const img = entity?.images?.[0]?.image_url;
  return img ? (
    <img src={img} alt="" className="thumb-sm" />
  ) : (
    <div className="thumb-sm" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--green-100)', color: 'var(--green-600)' }}>
      <Icon size={18} />
    </div>
  );
}
