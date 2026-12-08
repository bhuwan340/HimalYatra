import client from '../api/client.js';

/** Auth + personal endpoints under /user. */

export const userService = {
  /** POST /user/register/ → { token, user } */
  async register({ name, country, email, password }) {
    const res = await client.post('/user/register/', { name, country, email, password });
    return res?.data; // { token, user }
  },

  /** POST /user/logIn/ → { token, user } */
  async login({ email, password }) {
    const res = await client.post('/user/logIn/', { email, password });
    return res?.data; // { token, user }
  },

  /** POST /user/logout/ (stateless) */
  async logout() {
    await client.post('/user/logout/');
  },

  /** POST /user/forgetPassword/ → sends 6-digit OTP email */
  async forgetPassword(email) {
    const res = await client.post('/user/forgetPassword/', { email });
    return res?.data;
  },

  /** POST /user/verify_otp/ */
  async verifyOtp(email, otp) {
    const res = await client.post('/user/verify_otp/', { email, otp });
    return res?.data;
  },

  /** PUT /user/setNewPassword/ */
  async setNewPassword(email, newPassword) {
    const res = await client.put('/user/setNewPassword/', { email, newPassword });
    return res?.data;
  },

  /** GET /user/dashboard/ → { user, hotels, places } (top rated) */
  async getDashboardSummary(limit = 5) {
    const res = await client.get('/user/dashboard/', { params: { limit } });
    return res?.data ?? null;
  },

  /** PUT /user/profile/ → { user: { id, email, country } } */
  async updateProfile({ email, country }) {
    const res = await client.put('/user/profile/', { email, country });
    return res?.data?.user ?? null;
  },
};
