import client from '../api/client.js';

/**
 * Review endpoints — ALL require JWT (including the read endpoints).
 * The frontend therefore only renders review sections for logged-in users.
 */

export const reviewService = {
  /** GET /reviews/me → { total, reviews } */
  async getMine(limit = 20, offset = 0) {
    const res = await client.get('/reviews/me', { params: { limit, offset } });
    return { total: res?.data?.total ?? 0, reviews: res?.data?.reviews ?? [] };
  },

  // ── Hotel reviews ──────────────────────────────────────────────────────
  async getHotelReviews(hotelId) {
    const res = await client.get(`/reviews/hotel/${hotelId}`);
    return { total: res?.data?.total ?? 0, reviews: res?.data?.reviews ?? [] };
  },
  async addHotelReview(hotelId, { rating, comment }) {
    const res = await client.post(`/reviews/hotel/${hotelId}`, { rating, comment });
    return res?.data;
  },
  async updateHotelReview(reviewId, { rating, comment }) {
    const res = await client.put(`/reviews/hotel/${reviewId}`, { rating, comment });
    return res?.data;
  },
  async deleteHotelReview(reviewId) {
    await client.delete(`/reviews/hotel/${reviewId}`);
  },

  // ── Place reviews ──────────────────────────────────────────────────────
  async getPlaceReviews(placeId) {
    const res = await client.get(`/reviews/place/${placeId}`);
    return { total: res?.data?.total ?? 0, reviews: res?.data?.reviews ?? [] };
  },
  async addPlaceReview(placeId, { rating, comment }) {
    const res = await client.post(`/reviews/place/${placeId}`, { rating, comment });
    return res?.data;
  },
  async updatePlaceReview(reviewId, { rating, comment }) {
    const res = await client.put(`/reviews/place/${reviewId}`, { rating, comment });
    return res?.data;
  },
  async deletePlaceReview(reviewId) {
    await client.delete(`/reviews/place/${reviewId}`);
  },
};
