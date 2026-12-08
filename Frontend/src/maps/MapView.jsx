import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, Polyline, useMapEvents } from 'react-leaflet';
import { Navigation, X, LocateFixed, MapPin } from 'lucide-react';
import MarkerLayer from './MarkerLayer.jsx';
import NavigatorMarker, { NAV_STATUS } from './NavigatorMarker.jsx';
import useLiveLocation from './useLiveLocation.js';
import mapIcons from './mapIcons.js';

const TILE_URL = import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION =
  import.meta.env.VITE_MAP_ATTRIBUTION ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const NEPAL_CENTER = [28.2, 84.1];
const DEFAULT_ZOOM = 7;
const USER_ZOOM = 14;

/** Fits the view to the route/markers whenever they change. */
function FitBounds({ positions, active, keepCurrent }) {
  const map = useMapEvents({});
  useEffect(() => {
    if (!active) return;
    if (!positions || positions.length < 2) {
      if (!keepCurrent) map.setView(NEPAL_CENTER, DEFAULT_ZOOM);
      return;
    }
    const bounds = positions.reduce((acc, pos) => acc.extend(pos), map.getBounds());
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [positions, map, active, keepCurrent]);
  return null;
}

/**
 * One-time default view: when the live location first resolves, fly to the
 * user's position and zoom in (the requested "default zoomed to my location").
 */
function DefaultUserView({ location, enabled, onCentered }) {
  const map = useMapEvents({});
  const done = useRef(false);

  useEffect(() => {
    if (!enabled || !location || done.current) return;
    done.current = true;
    map.flyTo([location.latitude, location.longitude], USER_ZOOM, { animate: true, duration: 1.2 });
    onCentered?.();
  }, [location, enabled, map, onCentered]);

  return null;
}

/**
 * "You are here" marker — uses the navigator arrow PNG from the uploaded
 * maps.zip (assets/icons/maps/navigation3.png) plus an accuracy halo.
 */
function UserLocationMarker({ location }) {
  if (!location) return null;
  return (
    <>
      <Marker
        position={[location.latitude, location.longitude]}
        icon={mapIcons.NavigatorIcon}
        zIndexOffset={900}
      >
        <Popup>
          <div className="nav-popup">
            <b>You are here</b>
            <small>Live location · Namaste! 🙏</small>
          </div>
        </Popup>
      </Marker>
      <CircleMarker
        center={[location.latitude, location.longitude]}
        radius={location.accuracy ? Math.max(4, Math.min(24, location.accuracy / 4)) : 6}
        pathOptions={{ color: 'rgba(242,183,5,0.6)', fillColor: 'rgba(242,183,5,0.25)', fillOpacity: 0.3, weight: 1 }}
      />
    </>
  );
}

/**
 * MapView with the features from the uploaded maps.zip applied:
 *  - inbuilt PNG icons (hotel / place / bus stop / navigation arrow)
 *  - card popups (image + name + address + rating + Navigate / View Details)
 *  - marker clustering (visible branded cluster icon)
 *  - live navigation: click "Navigate" on any popup → rotating arrow at your
 *    live location, distance & status panel, follow-my-location flying.
 *  - live user location marker (navigator arrow PNG) that the map defaults to.
 *
 * props: hotels, places, busStops, route, height, className,
 *        showNavigation (default true), showUserLocation (default = showNavigation),
 *        onHotelDetails(hotel)
 */
export default function MapView({
  hotels = [],
  places = [],
  busStops = [],
  route = null,
  height = 560,
  className = '',
  showNavigation = true,
  showUserLocation,
  onHotelDetails,
}) {
  const [navTarget, setNavTarget] = useState(null);
  const [navInfo, setNavInfo] = useState({ distance: null, status: null });
  const [userCentered, setUserCentered] = useState(false);
  const live = useLiveLocation();
  const liveLocation = live.location;
  const mapRef = useRef(null);

  const showUser = showUserLocation ?? showNavigation;

  const valid = (items, key) => items.filter((i) => i?.[key] != null && i?.latitude != null && i?.longitude != null);
  const hotelMarkers = useMemo(() => valid(hotels, 'hotel_id'), [hotels]);
  const placeMarkers = useMemo(() => valid(places, 'place_id'), [places]);
  const busMarkers = useMemo(() => valid(busStops, 'bus_stop_id'), [busStops]);

  const startNavigation = (entity) => {
    if (!entity?.latitude || !entity?.longitude) return;
    setNavTarget({ latitude: entity.latitude, longitude: entity.longitude, name: entity.name });
    setNavInfo({ distance: null, status: null });
  };

  const stopNavigation = () => {
    setNavTarget(null);
    setNavInfo({ distance: null, status: null });
  };

  const flyToLive = () => {
    if (liveLocation) {
      mapRef.current?.flyTo([liveLocation.latitude, liveLocation.longitude], USER_ZOOM, { animate: true, duration: 2 });
      setUserCentered(true);
    }
  };

  const navStatusText = {
    [NAV_STATUS.VISITED]: 'You have arrived 🎉',
    [NAV_STATUS.NEARBY]: 'Destination is nearby',
    [NAV_STATUS.TRAVELLING]: 'Following your live location…',
  };

  const statusColor = {
    [NAV_STATUS.VISITED]: 'var(--color-accent)',
    [NAV_STATUS.NEARBY]: 'var(--color-accent-gold)',
    [NAV_STATUS.TRAVELLING]: 'var(--color-primary)',
  };

  return (
    <div className={`map-shell ${className}`} style={{ height }}>
      <MapContainer ref={mapRef} center={NEPAL_CENTER} zoom={DEFAULT_ZOOM} scrollWheelZoom style={{ width: '100%', height: '100%' }}>
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />

        <MarkerLayer
          hotels={hotelMarkers}
          places={placeMarkers}
          busStops={busMarkers}
          onNavigate={showNavigation ? startNavigation : undefined}
          onHotelDetails={onHotelDetails}
        />

        {/* Route polyline */}
        {route?.coordinates?.length ? (
          <Polyline positions={route.coordinates} pathOptions={{ color: '#0b6fa8', weight: 5, opacity: 0.85 }} />
        ) : null}

        {/* Live navigation (uploaded maps.zip feature) */}
        {showNavigation && navTarget ? <NavigatorMarker target={navTarget} onStatus={setNavInfo} /> : null}

        {/* Live user location — navigator arrow image, shown unless navigating */}
        {showUser && !navTarget ? <UserLocationMarker location={liveLocation} /> : null}

        {/* Default view: zoom to the user's location on first fix */}
        {showUser ? <DefaultUserView location={liveLocation} enabled onCentered={() => setUserCentered(true)} /> : null}

        {/* Fit bounds — disabled while navigating or after centering on the user */}
        <FitBounds
          active={!(showNavigation && navTarget) && !(showUser && userCentered)}
          keepCurrent={showUser && userCentered}
          positions={[
            ...hotelMarkers.map((h) => [h.latitude, h.longitude]),
            ...placeMarkers.map((p) => [p.latitude, p.longitude]),
            ...busMarkers.map((b) => [b.latitude, b.longitude]),
            ...(route?.coordinates || []),
          ]}
        />
      </MapContainer>

      {/* ── Navigation panel ─────────────────────────────────────────── */}
      {showNavigation && navTarget ? (
        <div className="nav-panel">
          <div className="nav-panel-head">
            <Navigation size={15} />
            <b>{navTarget.name}</b>
            <button type="button" className="nav-stop" onClick={stopNavigation} aria-label="Stop navigation">
              <X size={14} />
            </button>
          </div>
          <div className="nav-panel-body">
            <div className="nav-dist">
              {navInfo.distance != null
                ? navInfo.distance < 1
                  ? `${Math.round(navInfo.distance * 1000)} m`
                  : `${navInfo.distance.toFixed(1)} km`
                : '…'}
            </div>
            <span className="nav-status-text" style={{ color: statusColor[navInfo.status] || 'var(--ink-soft)' }}>
              {navStatusText[navInfo.status] || 'Locating you…'}
            </span>
          </div>
        </div>
      ) : null}

      {/* Live location button */}
      {showUser && liveLocation && !navTarget ? (
        <button
          className="btn btn-white btn-icon"
          style={{ position: 'absolute', right: 12, top: 12, zIndex: 500 }}
          onClick={flyToLive}
          aria-label="Go to my location"
          title="Go to my location"
        >
          <LocateFixed size={17} style={{ color: 'var(--color-primary)' }} />
        </button>
      ) : null}

      {live.error && showUser ? (
        <div className="map-geo-error">
          <MapPin size={12} /> {live.error}
        </div>
      ) : null}
    </div>
  );
}
