import client from '../api/client.js';
import { normalizeBusStop } from './busStopService.js';

/**
 * Admin endpoints — all require JWT with roles:'admin' in the payload.
 *
 * Create-with-images endpoints use multipart/form-data:
 *   fields as string values + `images` file array (max 5, jpg/png/webp, ≤5MB).
 */

function buildFormData(fields) {
  const fd = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') fd.append(key, String(value));
  });
  return fd;
}

async function unwrapList(res, key) {
  const list = Array.isArray(res?.data) ? res.data : Array.isArray(res?.data?.[key]) ? res.data[key] : [];
  if (res?.data?.total != null) list.total = res.data.total;
  return list;
}

export const adminService = {
  // ── Hotels ─────────────────────────────────────────────────────────────
  /** POST /admin/addHotels (multipart) */
  async addHotel(fields, images = []) {
    const fd = buildFormData(fields);
    images.forEach((file) => fd.append('images', file));
    const res = await client.post('/admin/addHotels', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    return res?.data; // { hotel_id, images }
  },

  /** PUT /admin/updateHotel/:id (JSON — same fields, no images) */
  async updateHotel(hotelId, fields) {
    const res = await client.put(`/admin/updateHotel/${hotelId}`, fields);
    return res?.data;
  },

  /** DELETE /admin/delHotel/:id */
  async deleteHotel(hotelId) {
    await client.delete(`/admin/delHotel/${hotelId}`);
  },

  /** POST /admin/hotels/:id/images (multipart) */
  async addHotelImages(hotelId, images = []) {
    const fd = new FormData();
    images.forEach((file) => fd.append('images', file));
    const res = await client.post(`/admin/hotels/${hotelId}/images`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res?.data;
  },

  /** DELETE /admin/hotels/:hotel_id/images/:image_id */
  async deleteHotelImage(hotelId, imageId) {
    await client.delete(`/admin/hotels/${hotelId}/images/${imageId}`);
  },

  /** GET /admin/hotels — all, no pagination */
  async getHotels() {
    const res = await client.get('/admin/hotels');
    return res?.data?.hotels ?? [];
  },

  /** GET /admin/hotels/:id */
  async getHotelById(hotelId) {
    const res = await client.get(`/admin/hotels/${hotelId}`);
    return res?.data?.hotel ?? null;
  },

  // ── Places ─────────────────────────────────────────────────────────────
  async addPlace(fields, images = []) {
    const fd = buildFormData(fields);
    images.forEach((file) => fd.append('images', file));
    const res = await client.post('/admin/addPlaces', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    return res?.data; // { place_id, images }
  },

  async updatePlace(placeId, fields) {
    const res = await client.put(`/admin/updatePlace/${placeId}`, fields);
    return res?.data;
  },

  async deletePlace(placeId) {
    await client.delete(`/admin/delPlace/${placeId}`);
  },

  async addPlaceImages(placeId, images = []) {
    const fd = new FormData();
    images.forEach((file) => fd.append('images', file));
    const res = await client.post(`/admin/places/${placeId}/images`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res?.data;
  },

  async deletePlaceImage(placeId, imageId) {
    await client.delete(`/admin/places/${placeId}/images/${imageId}`);
  },

  /** GET /admin/places — array (v2 wraps as { places, total }) */
  async getPlaces(limit = 100, offset = 0) {
    return unwrapList(await client.get('/admin/places', { params: { limit, offset } }), 'places');
  },

  async getPlaceById(placeId) {
    const res = await client.get(`/admin/places/${placeId}`);
    return res?.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : null;
  },

  // ── Bus stops ──────────────────────────────────────────────────────────
  /** POST /admin/addBus_Stop (JSON) */
  async addBusStop(fields, destinations = []) {
    const res = await client.post('/admin/addBus_Stop', { ...fields, destinations });
    return res?.data; // { bus_stop_id, destinations }
  },

  /** PUT /admin/updateBus_stop/:id (JSON) */
  async updateBusStop(busStopId, fields, destinations = []) {
    const res = await client.put(`/admin/updateBus_stop/${busStopId}`, { ...fields, destinations });
    return res?.data;
  },

  /** DELETE /admin/delBus_stop/:id */
  async deleteBusStop(busStopId) {
    await client.delete(`/admin/delBus_stop/${busStopId}`);
  },

  /** GET /admin/bus-stops (limit/offset) — normalized (v2 wraps as { busStops, total }) */
  async getBusStops(limit = 100, offset = 0) {
    const list = await unwrapList(await client.get('/admin/bus-stops', { params: { limit, offset } }), 'busStops');
    const normalized = list.map(normalizeBusStop);
    if (list.total != null) normalized.total = list.total;
    return normalized;
  },

  async getBusStopById(busStopId) {
    const res = await client.get(`/admin/bus-stops/${busStopId}`);
    return res?.data && typeof res.data === 'object' && !Array.isArray(res.data)
      ? normalizeBusStop(res.data)
      : null;
  },

  // ── Dashboard (v2) ─────────────────────────────────────────────────────
  /** GET /admin/dashboard → { counts, recentReviews } */
  async getDashboard() {
    const res = await client.get('/admin/dashboard');
    return res?.data ?? null;
  },

  // ── Trips (v2 — admin can view/delete any trip) ────────────────────────
  /** GET /admin/trips → { trips, total } */
  async getTrips(limit = 10, offset = 0) {
    return unwrapList(await client.get('/admin/trips', { params: { limit, offset } }), 'trips');
  },

  /** GET /admin/trips/:trip_id */
  async getTripById(tripId) {
    const res = await client.get(`/admin/trips/${tripId}`);
    return res?.data ?? null;
  },

  /** DELETE /admin/trips/:trip_id */
  async deleteTrip(tripId) {
    await client.delete(`/admin/trips/${tripId}`);
  },

  // ── Users (v2 — full admin CRUD) ───────────────────────────────────────
  /** GET /admin/users → { users, total } */
  async getUsers(limit = 100, offset = 0) {
    return unwrapList(await client.get('/admin/users', { params: { limit, offset } }), 'users');
  },

  /** POST /admin/users — { name, country, email, password, role? } */
  async createUser(payload) {
    const res = await client.post('/admin/users', payload);
    return res?.data?.user ?? null;
  },

  /** PUT /admin/users/:id — { name?, country?, email?, role?, password? } */
  async updateUser(userId, payload) {
    const res = await client.put(`/admin/users/${userId}`, payload);
    return res?.data?.user ?? null;
  },

  /** DELETE /admin/users/:id */
  async deleteUser(userId) {
    await client.delete(`/admin/users/${userId}`);
  },

  // ── Reviews (v2 — moderation delete added) ─────────────────────────────
  /** GET /admin/reviews → { reviews, total } */
  async getReviews(limit = 100, offset = 0) {
    return unwrapList(await client.get('/admin/reviews', { params: { limit, offset } }), 'reviews');
  },

  /** DELETE /admin/reviews/hotel|place/:review_id */
  async deleteReview(type, reviewId) {
    await client.delete(`/admin/reviews/${type}/${reviewId}`);
  },

  // ── Settings (v2 — key/value store) ────────────────────────────────────
  /** GET /admin/settings → { settings, map } */
  async getSettings() {
    const res = await client.get('/admin/settings');
    return res?.data ?? null;
  },

  /** PUT /admin/settings/:key — { value, description? } */
  async updateSetting(key, value, description) {
    const res = await client.put(`/admin/settings/${encodeURIComponent(key)}`, { value, description });
    return res?.data ?? null;
  },

  /** DELETE /admin/settings/:key */
  async deleteSetting(key) {
    await client.delete(`/admin/settings/${encodeURIComponent(key)}`);
  },
};
