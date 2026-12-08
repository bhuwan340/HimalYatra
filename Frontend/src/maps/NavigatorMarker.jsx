import { useEffect } from 'react';
import { Marker, Popup, CircleMarker } from 'react-leaflet';
import 'leaflet-rotatedmarker';
import useLiveLocation from './useLiveLocation.js';
import FollowUser from './useFollowUser.js';
import mapIcons from './mapIcons.js';
import { calDistanceKm, calculateAngle } from './geo.js';

export const NAV_STATUS = {
  VISITED: 'visited',
  NEARBY: 'nearby',
  TRAVELLING: 'travelling',
};

/**
 * Live navigation marker (ported from maps.zip components/navigatorPupups.jsx):
 *  - rotates the navigation arrow by the bearing between the last two fixes
 *  - flies the map along with the user (FollowUser)
 *  - reports distance/status to the caller via onStatus so a panel can render
 *
 * Status thresholds (from the original): <0.2 km = visited, <1 km = nearby.
 */
export default function NavigatorMarker({ target, onStatus }) {
  const { location, previousLocation, loading } = useLiveLocation();

  useEffect(() => {
    if (!target || !location) return;
    const distance = calDistanceKm(target.latitude, target.longitude, location.latitude, location.longitude);
    const status = distance < 0.2 ? NAV_STATUS.VISITED : distance < 1 ? NAV_STATUS.NEARBY : NAV_STATUS.TRAVELLING;
    onStatus?.({ distance, status });
  }, [target, location, onStatus]);

  if (!location || !target) return null;

  const angle = calculateAngle(previousLocation, location);
  const distance = calDistanceKm(target.latitude, target.longitude, location.latitude, location.longitude);
  const status = distance < 0.2 ? NAV_STATUS.VISITED : distance < 1 ? NAV_STATUS.NEARBY : NAV_STATUS.TRAVELLING;

  const statusText = {
    [NAV_STATUS.VISITED]: `You are at ${target.name}.`,
    [NAV_STATUS.NEARBY]: `${target.name} is nearby.`,
    [NAV_STATUS.TRAVELLING]: `Continue travelling to ${target.name}.`,
  };

  return (
    <>
      <FollowUser location={location} />
      <Marker
        position={[location.latitude, location.longitude]}
        icon={mapIcons.NavigatorIcon}
        rotationAngle={angle}
        rotationOrigin="center"
        zIndexOffset={1000}
      >
        <Popup>
          <div className="nav-popup">
            <b>{target.name}</b>
            <span className={`nav-status ${status}`}>
              {status === NAV_STATUS.VISITED ? '✅' : status === NAV_STATUS.NEARBY ? '📍' : '🧭'} {statusText[status]}
            </span>
            <small>{distance < 1 ? `${Math.round(distance * 1000)} m away` : `${distance.toFixed(1)} km away`}</small>
          </div>
        </Popup>
      </Marker>
      {/* accuracy halo */}
      <CircleMarker
        center={[location.latitude, location.longitude]}
        radius={location.accuracy ? Math.max(4, Math.min(24, location.accuracy / 4)) : 6}
        pathOptions={{ color: 'rgba(242,183,5,0.6)', fillColor: 'rgba(242,183,5,0.25)', fillOpacity: 0.3, weight: 1 }}
      />
    </>
  );
}
