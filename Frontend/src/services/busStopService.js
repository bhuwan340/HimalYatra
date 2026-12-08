import client from '../api/client.js';

/**
 * Public bus stop endpoints. List endpoints return the raw array as `data`.
 *
 * ⚠️ Backend quirk: the DB columns are misspelled — the address column is
 * `adderss` and contact is `contact_no`. The create/update controllers accept
 * `address`/`contact` and map them positionally, so reads are normalized here.
 */

export function normalizeBusStop(raw = {}) {
  return {
    ...raw,
    address: raw.address ?? raw.adderss ?? '',
    contact: raw.contact ?? raw.contact_no ?? '',
    destinations: Array.isArray(raw.destinations) ? raw.destinations : [],
  };
}

/**
 * Backend v2 wraps bus stop lists as { busStops, total } (was a raw array).
 * Defensive unwrap keeps the frontend working against both shapes.
 */
async function unwrapArray(res) {
  const list = Array.isArray(res?.data) ? res.data : Array.isArray(res?.data?.busStops) ? res.data.busStops : [];
  const normalized = list.map(normalizeBusStop);
  if (res?.data?.total != null) normalized.total = res.data.total;
  return normalized;
}

export const busStopService = {
  /** GET /BusStops/getAllBusStops */
  async getAll(limit = 10, offset = 0) {
    return unwrapArray(await client.get('/BusStops/getAllBusStops', { params: { limit, offset } }));
  },

  /** GET /BusStops/search?name= */
  async searchByName(name, limit = 10, offset = 0) {
    return unwrapArray(await client.get('/BusStops/search', { params: { name, limit, offset } }));
  },

  /** GET /BusStops/getBusStopById/:id */
  async getById(busStopId) {
    const res = await client.get(`/BusStops/getBusStopById/${busStopId}`);
    return res?.data && typeof res.data === 'object' && !Array.isArray(res.data)
      ? normalizeBusStop(res.data)
      : null;
  },

  /** GET /BusStops/getBusStopByCity/:city */
  async getByCity(city, limit = 10, offset = 0) {
    return unwrapArray(await client.get(`/BusStops/getBusStopByCity/${encodeURIComponent(city)}`, { params: { limit, offset } }));
  },

  /**
   * GET /BusStops/getAllBusStops — backend v2 combined filters + sorting + total.
   * params: { name, city, sort, order, limit, offset }
   */
  async list(params = {}) {
    return unwrapArray(await client.get('/BusStops/getAllBusStops', { params }));
  },
};
