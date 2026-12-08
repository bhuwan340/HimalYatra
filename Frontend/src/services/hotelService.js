import client from '../api/client.js';

/**
 * Public hotel endpoints. List endpoints return { hotels }, detail returns { hotel }.
 * Images are attached to every hotel by the backend.
 */

async function unwrapHotels(res) {
  return res?.data?.hotels ?? [];
}

export const hotelService = {
  /** GET /Hotels/ — top rated (rating DESC), paginated */
  async getTopRated(limit = 10, offset = 0) {
    return unwrapHotels(await client.get('/Hotels/', { params: { limit, offset } }));
  },

  /** GET /Hotels/search?name= */
  async searchByName(name, limit = 10, offset = 0) {
    return unwrapHotels(await client.get('/Hotels/search', { params: { name, limit, offset } }));
  },

  /** GET /Hotels/getHotelById/:id */
  async getById(hotelId) {
    const res = await client.get(`/Hotels/getHotelById/${hotelId}`);
    return res?.data?.hotel ?? null;
  },

  /** GET /Hotels/getHotelByCity/:city */
  async getByCity(city, limit = 10, offset = 0) {
    return unwrapHotels(await client.get(`/Hotels/getHotelByCity/${encodeURIComponent(city)}`, { params: { limit, offset } }));
  },

  /** GET /Hotels/getHotelByCategory/:category */
  async getByCategory(category, limit = 10, offset = 0) {
    return unwrapHotels(await client.get(`/Hotels/getHotelByCategory/${encodeURIComponent(category)}`, { params: { limit, offset } }));
  },

  /** GET /Hotels/getHotelByPriceCategory/:price_category */
  async getByPriceCategory(priceCategory, limit = 10, offset = 0) {
    return unwrapHotels(await client.get(`/Hotels/getHotelByPriceCategory/${encodeURIComponent(priceCategory)}`, { params: { limit, offset } }));
  },

  /**
   * GET /Hotels/ — backend v2 combined filters + sorting + total.
   * params: { name, city, hotel_category, price_category, min_rating, sort, order, limit, offset }
   */
  async list(params = {}) {
    const res = await client.get('/Hotels/', { params });
    const hotels = unwrapHotels(res);
    if (res?.data?.total != null) hotels.total = res.data.total;
    return hotels;
  },
};
