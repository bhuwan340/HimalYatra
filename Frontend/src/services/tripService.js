import client from '../api/client.js';

/**
 * Trip endpoints — all require JWT (interceptor attaches it).
 * Ownership is enforced by the backend.
 */

export const tripService = {
  /** POST /trips/create — body per backend contract */
  async create(payload) {
    const res = await client.post('/trips/create', payload);
    return res?.data?.trip_id;
  },

  /** GET /trips?limit&offset — own trips, newest first */
  async list(limit = 10, offset = 0) {
    const res = await client.get('/trips', { params: { limit, offset } });
    return res?.data?.trips ?? [];
  },

  /** GET /trips/:trip_id → { trip, hotels, places, busStops } */
  async getById(tripId) {
    const res = await client.get(`/trips/${tripId}`);
    return res?.data ?? null;
  },

  /** PUT /trips/:trip_id */
  async update(tripId, payload) {
    const res = await client.put(`/trips/${tripId}`, payload);
    return res?.data?.trip_id;
  },

  /** DELETE /trips/:trip_id */
  async remove(tripId) {
    await client.delete(`/trips/${tripId}`);
  },

  /** POST /trips/:trip_id/hotels — { hotels: [{hotel_id, check_in?, check_out?, visit_order?}] } */
  async addHotels(tripId, hotels) {
    await client.post(`/trips/${tripId}/hotels`, { hotels });
  },

  /** DELETE /trips/:trip_id/hotels/:hotel_id */
  async removeHotel(tripId, hotelId) {
    await client.delete(`/trips/${tripId}/hotels/${hotelId}`);
  },

  /** POST /trips/:trip_id/places — { places: [{place_id, visit_order?}] } */
  async addPlaces(tripId, places) {
    await client.post(`/trips/${tripId}/places`, { places });
  },

  /** DELETE /trips/:trip_id/places/:place_id */
  async removePlace(tripId, placeId) {
    await client.delete(`/trips/${tripId}/places/${placeId}`);
  },

  /** POST /trips/:trip_id/busstops — { busStops: [{bus_stop_id, stop_order?}] } */
  async addBusStops(tripId, busStops) {
    await client.post(`/trips/${tripId}/busstops`, { busStops });
  },

  /** DELETE /trips/:trip_id/busstops/:bus_stop_id */
  async removeBusStop(tripId, busStopId) {
    await client.delete(`/trips/${tripId}/busstops/${busStopId}`);
  },
};
