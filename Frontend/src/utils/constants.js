/**
 * App-wide constants derived from the backend database schema.
 * (Cities/categories are the values used by the HimalYatra project data.)
 */

export const NEPAL_CITIES = [
  'Kathmandu',
  'Pokhara',
  'Chitwan',
  'Lalitpur',
  'Bhaktapur',
  'Lumbini',
  'Nagarkot',
  'Butwal',
  'Bharatpur',
  'Biratnagar',
  'Janakpur',
  'Dharan',
];

export const HOTEL_CATEGORIES = ['Luxury', 'Boutique', 'Budget', 'Resort', 'Homestay', 'Heritage'];

export const PRICE_CATEGORIES = ['Budget', 'Economy', 'Mid-Range', 'Premium', 'Luxury'];

export const PLACE_CATEGORIES = ['Heritage', 'Nature', 'Adventure', 'Religious', 'Culture', 'Viewpoint'];

export const TRIP_STATUSES = ['planned', 'active', 'completed', 'cancelled'];

export const ROLES = { USER: 'user', ADMIN: 'admin' };

export const STORAGE_KEYS = { TOKEN: 'himalyatra_token', USER: 'himalyatra_user' };

export const IMAGE_LIMITS = { MAX_FILES: 5, MAX_SIZE_MB: 5, ACCEPT: 'image/jpeg,image/jpg,image/png,image/webp' };

export const DEFAULT_PAGE_SIZE = 10;

/** List endpoints return rows but no total — pagination uses hasMore = rows.length === limit */
export const PAGE_SIZES = [6, 10, 20];

export const MAX_OSRM_COORDINATES = 100;

/** Hero background slideshow images (rotates automatically). */
export const HERO_SLIDES = [
  'https://sc04.alicdn.com/kf/S4a8d7ba8e1cf4b138f1bd4df42dec48bh.jpg',
  'https://sc04.alicdn.com/kf/S1a4477941b7f4e748514a353156078ado.jpg',
  'https://sc04.alicdn.com/kf/Se5f2770b06c043ae90de1beeaa02960bn.jpg',
];

/** Seconds each hero slide stays visible. */
export const HERO_SLIDE_INTERVAL_MS = 5000;
