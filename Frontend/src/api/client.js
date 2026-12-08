import axios from 'axios';
import { storage } from '../utils/storage.js';

/**
 * Reusable axios client.
 *
 * - Base URL comes exclusively from VITE_API_URL (never hardcoded in pages).
 *   The backend mounts routes at the root (no /api prefix), so a trailing
 *   "/api" in the env value is normalized away.
 * - Automatically attaches `Authorization: Bearer <jwt>`.
 * - Unwraps the backend envelope `{ success, message, data }`.
 * - On 401 clears the session and redirects to /login (except for auth
 *   endpoints where 401/404 are normal business responses).
 * - Network failures are surfaced with a friendly message.
 */

function normalizeBaseUrl(raw) {
  const url = (raw || 'http://localhost:5000').trim().replace(/\/+$/, '');
  // Strip a single trailing "/api" — this backend has no /api mount.
  return url.replace(/\/api$/, '');
}

const client = axios.create({
  baseURL: normalizeBaseUrl(import.meta.env.VITE_API_URL),
  timeout: 25000,
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.request.use((config) => {
  const token = storage.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth endpoints where 401 is a legitimate business response (bad password etc.)
const AUTH_PATHS = [
  '/user/logIn',
  '/user/register',
  '/user/forgetPassword',
  '/user/verify_otp',
  '/user/setNewPassword',
];

client.interceptors.response.use(
  (response) => response.data, // { success, message, data }
  (error) => {
    const response = error.response;
    const url = error.config?.url || '';

    if (!response) {
      const networkError = {
        status: 0,
        message:
          error.code === 'ECONNABORTED'
            ? 'The request timed out. Please try again.'
            : 'Cannot reach the server. Check that the backend is running and VITE_API_URL is correct.',
        errorCode: 'NETWORK_ERROR',
        data: null,
      };
      return Promise.reject(networkError);
    }

    const normalized = {
      status: response.status,
      message: response.data?.message || `Request failed (${response.status})`,
      errorCode: response.data?.errorCode || null,
      data: response.data?.data ?? null,
    };

    const isAuthEndpoint = AUTH_PATHS.some((p) => url.includes(p));
    if (response.status === 401 && !isAuthEndpoint) {
      storage.clearSession();
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }

    return Promise.reject(normalized);
  }
);

export default client;
