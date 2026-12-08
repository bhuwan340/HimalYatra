import express from 'express';
import { errorResponse, successResponse } from '../services/response.js';


const router = express.Router();

const OSRM_URL = (process.env.OSRM_API_URL || 'https://router.project-osrm.org').replace(/\/+$/, '');
const PROFILES = ['driving', 'walking', 'cycling'];

// Mounted at /route in server.js — the handler lives at the router root.
router.get('/', async (req, res) => {
    try {
        const stops = String(req.query.stops || '');
        const coords = stops
            .split(';')
            .map((pair) => pair.split(',').map((v) => Number(v.trim())));

        if (coords.length < 2 || coords.some((c) => c.length !== 2 || Number.isNaN(c[0]) || Number.isNaN(c[1]))) {
            return errorResponse(res, 400, 'stops must be "lat,lng;lat,lng" with at least 2 stops', 'INVALID_STOPS');
        }
        if (coords.some(([lat]) => lat < -90 || lat > 90) || coords.some(([, lng]) => lng < -180 || lng > 180)) {
            return errorResponse(res, 400, 'Coordinates out of range', 'INVALID_STOPS');
        }

        const profile = PROFILES.includes(req.query.profile) ? req.query.profile : 'driving';
        const lngLat = coords.map(([lat, lng]) => `${lng},${lat}`).join(';');
        const url = `${OSRM_URL}/route/v1/${profile}/${lngLat}?overview=full&geometries=geojson&steps=false`;

        const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
        if (!response.ok) throw new Error(`OSRM responded with ${response.status}`);

        const data = await response.json();
        const route = data.routes?.[0];
        if (!route) {
            return errorResponse(res, 404, 'No route found between the given stops', 'NO_ROUTE');
        }

        return successResponse(res, 200, 'Route fetched successfully', {
            profile,
            distance: route.distance,          // meters
            duration: route.duration,          // seconds
            coordinates: (route.geometry?.coordinates || []).map(([lng, lat]) => [lat, lng]),
        });
    } catch (err) {
        console.error('OSRM proxy error:', err?.message || err);
        return errorResponse(res, 502, 'Routing service unavailable. Check OSRM_API_URL.', 'OSRM_UNAVAILABLE');
    }
});

export default router;
