import { useEffect, useState } from 'react';

/**
 * Continuous geolocation tracking (ported from maps.zip hooks/useLiveLocation.js).
 * Watches the position with high accuracy and keeps the previous fix so the
 * navigation arrow can be rotated by the travelled bearing.
 */
export default function useLiveLocation() {
  const [locations, setLocations] = useState({ previous: null, current: null });
  const [error, setError] = useState(navigator.geolocation ? null : 'Geolocation is not supported.');

  useEffect(() => {
    if (!navigator.geolocation) return undefined;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setLocations((prev) => ({
          previous: prev.current,
          current: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          },
        }));
      },
      (err) => setError(err.message),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  return {
    location: locations.current,
    previousLocation: locations.previous,
    loading: locations.current === null && error === null,
    error,
  };
}
