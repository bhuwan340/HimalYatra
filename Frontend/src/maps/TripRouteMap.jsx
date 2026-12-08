import { useEffect, useMemo, useState } from 'react';
import { Route as RouteIcon, AlertTriangle } from 'lucide-react';
import MapView from './MapView.jsx';
import { getRoute } from '../services/osrmService.js';
import { distanceKm, durationText } from '../utils/format.js';

/**
 * Trip route map.
 *
 * ⚠️ The backend has no routing API — the frontend uses the public OSRM server
 * (VITE_OSRM_API_URL) and falls back to straight-line polylines when it fails.
 *
 * Props:
 *   hotels    [{ hotel_id, hotel_name, latitude, longitude, ... }]   (ordered)
 *   places    [{ place_id, place_name, latitude, longitude, ... }]   (ordered)
 *   busStops  [{ bus_stop_id, stop_name, latitude, longitude, ... }] (ordered)
 */
export default function TripRouteMap({ hotels = [], places = [], busStops = [], height = 420 }) {
  const [route, setRoute] = useState(null);
  const [routing, setRouting] = useState(false);
  const [routingError, setRoutingError] = useState(false);

  // Build the waypoint sequence: bus stops → places → hotels (each in its own order).
  const waypoints = useMemo(() => {
    const withCoord = (list) => list.filter((i) => i?.latitude != null && i?.longitude != null);
    return [...withCoord(busStops), ...withCoord(places), ...withCoord(hotels)];
  }, [hotels, places, busStops]);

  useEffect(() => {
    let cancelled = false;
    if (waypoints.length < 2) {
      setRoute(null);
      return;
    }
    setRouting(true);
    setRoutingError(false);
    getRoute(waypoints.map((w) => [w.latitude, w.longitude]))
      .then((r) => {
        if (cancelled) return;
        if (r) setRoute(r);
        else setRoutingError(true);
      })
      .catch(() => {
        if (!cancelled) setRoutingError(true);
      })
      .finally(() => {
        if (!cancelled) setRouting(false);
      });
    return () => {
      cancelled = true;
    };
  }, [waypoints]);

  const straightLine = useMemo(() => {
    if (waypoints.length < 2 || route) return null;
    return { coordinates: waypoints.map((w) => [w.latitude, w.longitude]) };
  }, [waypoints, route]);

  const showRoute = route || straightLine;

  return (
    <div>
      {waypoints.length >= 2 ? (
        <div className="route-summary">
          <span>
            <RouteIcon size={15} style={{ verticalAlign: -2, color: 'var(--green-700)' }} /> Total distance:{' '}
            <b>{routing ? '…' : distanceKm(route?.distance)}</b>
            {!route && !routing ? <small className="text-muted"> (straight line)</small> : null}
          </span>
          <span>
            ⏱ Estimated travel time: <b>{routing ? '…' : durationText(route?.duration)}</b>
          </span>
          <span className="text-small text-muted">
            {waypoints.length} stop{waypoints.length > 1 ? 's' : ''}
          </span>
        </div>
      ) : null}

      {routingError ? (
        <div className="notice warning" style={{ marginBottom: 10 }}>
          <AlertTriangle size={16} className="n-icon" />
          <div>
            OSRM routing server unreachable — showing straight-line route. The backend has no routing endpoint;
            set <code>VITE_OSRM_API_URL</code> to your OSRM instance for real road routes.
          </div>
        </div>
      ) : null}

      <MapView
        hotels={hotels.map((h) => ({ ...h, hotel_id: h.hotel_id, name: h.hotel_name || h.name, images: h.images }))}
        places={places.map((p) => ({ ...p, place_id: p.place_id, name: p.place_name || p.name, images: p.images }))}
        busStops={busStops.map((b) => ({ ...b, bus_stop_id: b.bus_stop_id, name: b.stop_name || b.name }))}
        route={showRoute}
        height={height}
        showNavigation={false}
      />
    </div>
  );
}
