/**
 * Admin-only SQL queries — resolves the "missing API report" items:
 *   - Admin dashboard summary (real counts)
 *   - Admin trip management (list any user's trips, delete)
 *   - Admin user management (create / update / delete)
 *   - Admin review moderation (list with total, delete)
 */

const dashboardCounts = [
    { key: 'hotels', sql: 'SELECT COUNT(*) AS total FROM hotels' },
    { key: 'places', sql: 'SELECT COUNT(*) AS total FROM place' },
    { key: 'busStops', sql: 'SELECT COUNT(*) AS total FROM bus_stop' },
    { key: 'users', sql: 'SELECT COUNT(*) AS total FROM users' },
    { key: 'trips', sql: 'SELECT COUNT(*) AS total FROM trips' },
    { key: 'reviews', sql: 'SELECT (SELECT COUNT(*) FROM hotel_reviews) + (SELECT COUNT(*) FROM place_reviews) AS total' },
];

const selectAllTrips = `
    SELECT t.*, u.name AS user_name, u.email AS user_email
    FROM trips t
    JOIN users u ON t.user_id = u.id
    ORDER BY t.created_at DESC
    LIMIT ? OFFSET ?
`;

const countAllTrips = 'SELECT COUNT(*) AS total FROM trips';

const selectAdminReviews = `
    SELECT hr.review_id AS id, hr.user_id, hr.rating, hr.comment, hr.created_at,
           u.name AS reviewer_name, h.name AS entity_name, 'hotel' AS entity_type
    FROM hotel_reviews hr
    JOIN users u ON hr.user_id = u.id
    JOIN hotels h ON hr.hotel_id = h.hotel_id
    UNION ALL
    SELECT pr.review_id AS id, pr.user_id, pr.rating, pr.comment, pr.created_at,
           u.name AS reviewer_name, p.name AS entity_name, 'place' AS entity_type
    FROM place_reviews pr
    JOIN users u ON pr.user_id = u.id
    JOIN place p ON pr.place_id = p.place_id
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
`;

const countAdminReviews =
    'SELECT (SELECT COUNT(*) FROM hotel_reviews) + (SELECT COUNT(*) FROM place_reviews) AS total';

const deleteHotelReview = 'DELETE FROM hotel_reviews WHERE review_id = ?';

const deletePlaceReview = 'DELETE FROM place_reviews WHERE review_id = ?';

const selectAllUsers = `
    SELECT id, name, email, country, role, created_at
    FROM users
    ORDER BY id DESC
    LIMIT ? OFFSET ?
`;

const countAllUsers = 'SELECT COUNT(*) AS total FROM users';

const insertAdminUser = 'INSERT INTO users (name, country, email, password, role) VALUES (?, ?, ?, ?, ?)';

const deleteOtpByUser = 'DELETE FROM otp WHERE user_id = ?';

const deleteHotelReviewsByUser = 'DELETE FROM hotel_reviews WHERE user_id = ?';

const deletePlaceReviewsByUser = 'DELETE FROM place_reviews WHERE user_id = ?';

const deleteTripItemsByUser = `
    DELETE FROM trip_hotels WHERE trip_id IN (SELECT trip_id FROM trips WHERE user_id = ?)
`;

const deleteTripPlacesByUser = `
    DELETE FROM trip_places WHERE trip_id IN (SELECT trip_id FROM trips WHERE user_id = ?)
`;

const deleteTripBusStopsByUser = `
    DELETE FROM trip_bus_stops WHERE trip_id IN (SELECT trip_id FROM trips WHERE user_id = ?)
`;

const deleteTripsByUser = 'DELETE FROM trips WHERE user_id = ?';

const deleteUser = 'DELETE FROM users WHERE id = ?';

const adminSql = {
    dashboardCounts,
    selectAllTrips,
    countAllTrips,
    selectAdminReviews,
    countAdminReviews,
    deleteHotelReview,
    deletePlaceReview,
    selectAllUsers,
    countAllUsers,
    insertAdminUser,
    deleteOtpByUser,
    deleteHotelReviewsByUser,
    deletePlaceReviewsByUser,
    deleteTripItemsByUser,
    deleteTripPlacesByUser,
    deleteTripBusStopsByUser,
    deleteTripsByUser,
    deleteUser,
};

export { adminSql };
