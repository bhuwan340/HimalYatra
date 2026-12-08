/**
 * Geo helpers ported from the uploaded maps.zip:
 *   service/calDistance.js  → haversine distance (km)
 *   service/rotatedAngle.js → bearing between two points (degrees)
 */

/** Distance between two coordinates in kilometres (haversine). */
export function calDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // earth radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** Bearing from previousLocation → location, 0–360°. */
export function calculateAngle(previousLocation, location) {
  if (!previousLocation || !location) return 0;
  const lat1 = (previousLocation.latitude * Math.PI) / 180;
  const lat2 = (location.latitude * Math.PI) / 180;
  const dLon = ((location.longitude - previousLocation.longitude) * Math.PI) / 180;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  const bearing = (Math.atan2(y, x) * 180) / Math.PI;
  return (bearing + 360) % 360;
}
