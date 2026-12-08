/**
 * Sample Kathmandu coordinates from the uploaded maps.zip data files.
 *
 * These are ONLY used as a clearly-labelled fallback when the backend returns
 * no entities with coordinates (e.g. an empty development database), so the
 * map still demonstrates markers + navigation. Real data always takes priority.
 */

export const SAMPLE_PLACES = [
  { place_id: 's1', name: 'Swayambhunath Stupa', address: 'Swayambhu, Kathmandu', city: 'Kathmandu', longitude: 85.290932, latitude: 27.714878, rating: 4.8, category: 'Religious Heritage' },
  { place_id: 's2', name: 'Kathmandu Durbar Square', address: 'Hanuman Dhoka, Kathmandu', city: 'Kathmandu', longitude: 85.307514, latitude: 27.704899, rating: 4.7, category: 'Historical' },
  { place_id: 's3', name: 'Pashupatinath Temple', address: 'Gaushala, Kathmandu', city: 'Kathmandu', longitude: 85.34887, latitude: 27.710379, rating: 4.9, category: 'Religious Heritage' },
  { place_id: 's4', name: 'Boudhanath Stupa', address: 'Boudha, Kathmandu', city: 'Kathmandu', longitude: 85.361561, latitude: 27.721506, rating: 4.9, category: 'Religious Heritage' },
  { place_id: 's5', name: 'Garden of Dreams', address: 'Kaiser Mahal, Tridevi Marg', city: 'Kathmandu', longitude: 85.315727, latitude: 27.714526, rating: 4.6, category: 'Park' },
  { place_id: 's6', name: 'Narayanhiti Palace Museum', address: 'Durbar Marg, Kathmandu', city: 'Kathmandu', longitude: 85.318596, latitude: 27.718319, rating: 4.5, category: 'Museum' },
  { place_id: 's7', name: 'Thamel', address: 'Thamel, Kathmandu', city: 'Kathmandu', longitude: 85.311836, latitude: 27.717245, rating: 4.6, category: 'Tourist Area' },
  { place_id: 's8', name: 'Ranipokhari', address: 'Kamal Pokhari, Kathmandu', city: 'Kathmandu', longitude: 85.316761, latitude: 27.707961, rating: 4.3, category: 'Historical' },
  { place_id: 's9', name: 'White Monastery', address: 'Nagarjun, Kathmandu', city: 'Kathmandu', longitude: 85.27645, latitude: 27.731285, rating: 4.8, category: 'Religious Heritage' },
  { place_id: 's10', name: 'Shivapuri National Park', address: 'Budhanilkantha, Kathmandu', city: 'Kathmandu', longitude: 85.397485, latitude: 27.81569, rating: 4.8, category: 'Nature' },
];

export const SAMPLE_HOTELS = [
  { hotel_id: 'sh1', name: 'Himalayan Horizon Hotel', address: 'Thamel, Kathmandu', city: 'Kathmandu', latitude: 27.717245, longitude: 85.323961, rating: 4.7, hotel_category: 'Luxury', min_price: 11000, max_price: 22000 },
  { hotel_id: 'sh2', name: 'Lakeside Comfort Inn', address: 'Lazimpat, Kathmandu', city: 'Kathmandu', latitude: 27.71582, longitude: 85.31745, rating: 4.5, hotel_category: 'Moderate', min_price: 4500, max_price: 9000 },
  { hotel_id: 'sh3', name: 'Evergreen Resort', address: 'Durbar Marg, Kathmandu', city: 'Kathmandu', latitude: 27.71968, longitude: 85.32688, rating: 4.6, hotel_category: 'Luxury', min_price: 10000, max_price: 18000 },
];

export const SAMPLE_BUS_STOPS = [
  { bus_stop_id: 'sb1', name: 'New Bus Park', address: 'Gongabu', city: 'Kathmandu', latitude: 27.73658, longitude: 85.31285, contact: '14567890' },
  { bus_stop_id: 'sb2', name: 'Ratna Park Bus Stop', address: 'Ratna Park', city: 'Kathmandu', latitude: 27.70495, longitude: 85.31497, contact: '14567891' },
  { bus_stop_id: 'sb3', name: 'Kalanki Bus Stop', address: 'Kalanki', city: 'Kathmandu', latitude: 27.69351, longitude: 85.28195, contact: '14567892' },
  { bus_stop_id: 'sb4', name: 'Koteshwor Bus Stop', address: 'Koteshwor', city: 'Kathmandu', latitude: 27.67897, longitude: 85.34992, contact: '14567893' },
  { bus_stop_id: 'sb5', name: 'Chabahil Bus Stop', address: 'Chabahil', city: 'Kathmandu', latitude: 27.72187, longitude: 85.34618, contact: '14567894' },
];

export function hasSampleFallback(hotels, places, busStops) {
  const count = (list) => (list || []).filter((i) => i?.latitude != null && i?.longitude != null).length;
  return count(hotels) + count(places) + count(busStops) === 0;
}
