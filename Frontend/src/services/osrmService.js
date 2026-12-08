import axios from 'axios';
import client from '../api/client.js';

/**
 * Routing client.
 *
 * Backend v2 now exposes the missing routing API: GET /route (OSRM proxy,
 * see backend Routes/osrmRoutes.js). The frontend calls the backend first,
 * then falls back to the public OSRM server (VITE_OSRM_API_URL) for
 * installations still running the v1 backend.
 */

const OSRM_URL = (import.meta.env.VITE_OSRM_API_URL || 'https://router.project-osrm.org').replace(/\/+$/, '');

/**
 * @param {Array<[number, number]>} coords [[lat, lng], ...]
 * @param {'driving'|'walking'|'cycling'} profile
 * @returns {Promise<{distance:number, duration:number, coordinates:Array<[number,number]>, source:string}|null>}
 */
export async function getRoute(coords, profile = 'driving') {
  if (!coords || coords.length < 2) return null;

  // 1) Backend routing proxy (v2): GET /route?stops=lat,lng;lat,lng
  try {
    const stops = coords.map(([lat, lng]) => `${lat},${lng}`).join(';');
    const res = await client.get('/route', { params: { stops, profile }, timeout: 15000 });
    const d = res?.data;
    if (d && Array.isArray(d.coordinates) && d.coordinates.length >= 2) {
      return { distance: d.distance, duration: d.duration, coordinates: d.coordinates, source: 'backend' };
    }
  } catch {
    // backend unreachable or v1 — fall through to the public OSRM server
  }

  // 2) Fallback: direct public OSRM server
  try {
    const lngLat = coords.map(([lat, lng]) => `${lng},${lat}`).join(';');
    const url = `${OSRM_URL}/route/v1/${profile}/${lngLat}?overview=full&geometries=geojson&steps=false`;
    const { data } = await axios.get(url, { timeout: 15000 });
    const route = data?.routes?.[0];
    if (!route) return null;
    return {
      distance: route.distance,
      duration: route.duration,
      coordinates: (route.geometry?.coordinates || []).map(([lng, lat]) => [lat, lng]),
      source: 'public-osrm',
    };
  } catch {
    return null;
  }
}

export function osrmBaseUrl() {
  return OSRM_URL;
}
