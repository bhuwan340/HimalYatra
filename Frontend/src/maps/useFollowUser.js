import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

/** Flies the map to the live user location (ported from maps.zip hooks/useMaps.js). */
export default function FollowUser({ location }) {
  const map = useMap();

  useEffect(() => {
    if (!location) return undefined;
    map.flyTo([location.latitude, location.longitude], Math.max(map.getZoom(), 16), { animate: true, duration: 2 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.latitude, location?.longitude, map]);

  return null;
}
