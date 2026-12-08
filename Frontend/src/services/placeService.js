import client from '../api/client.js';

/**
 * Public place endpoints. NOTE: list endpoints return the raw array as `data`
 * (not wrapped in {places}); detail returns the raw object.
 */

/**
 * Backend v2 wraps place lists as { places, total } (was a raw array).
 * Defensive unwrap keeps the frontend working against both shapes.
 */
async function unwrapArray(res) {
  const list = Array.isArray(res?.data) ? res.data : Array.isArray(res?.data?.places) ? res.data.places : [];
  if (res?.data?.total != null) list.total = res.data.total;
  return list;
}

export const placeService = {
  /** GET /Places/getAllPlaces */
  async getAll(limit = 10, offset = 0) {
    return unwrapArray(await client.get('/Places/getAllPlaces', { params: { limit, offset } }));
  },

  /** GET /Places/search?name= */
  async searchByName(name, limit = 10, offset = 0) {
    return unwrapArray(await client.get('/Places/search', { params: { name, limit, offset } }));
  },

  /** GET /Places/getPlaceById/:id */
  async getById(placeId) {
    const res = await client.get(`/Places/getPlaceById/${placeId}`);
    return res?.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : null;
  },

  /** GET /Places/getPlaceByCity/:city */
  async getByCity(city, limit = 10, offset = 0) {
    return unwrapArray(await client.get(`/Places/getPlaceByCity/${encodeURIComponent(city)}`, { params: { limit, offset } }));
  },

  /** GET /Places/getPlaceByCategory/:category */
  async getByCategory(category, limit = 10, offset = 0) {
    return unwrapArray(await client.get(`/Places/getPlaceByCategory/${encodeURIComponent(category)}`, { params: { limit, offset } }));
  },

  /** GET /Places/getPlaceByRating — rating DESC */
  async getByRating(limit = 10, offset = 0) {
    return unwrapArray(await client.get('/Places/getPlaceByRating', { params: { limit, offset } }));
  },

  /**
   * GET /Places/getAllPlaces — backend v2 combined filters + sorting + total.
   * params: { name, city, category, min_rating, sort, order, limit, offset }
   */
  async list(params = {}) {
    return unwrapArray(await client.get('/Places/getAllPlaces', { params }));
  },
};
