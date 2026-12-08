import db from '../config/mysql.js';
import bcrypt from 'bcrypt';
import { adminSql } from '../sql/adminSql.js';
import { userSql } from '../sql/userSql.js';
import { tripOpe } from '../repository/tripRepository.js';
import { errorResponse, successResponse } from '../services/response.js';

/**
 * Admin controller — resolves every "missing API" item from the report:
 *   - GET  /admin/dashboard                     (real counts)
 *   - GET  /admin/trips  · GET /admin/trips/:id · DELETE /admin/trips/:id
 *   - POST /admin/users  · PUT /admin/users/:id · DELETE /admin/users/:id
 *   - DELETE /admin/reviews/hotel|place/:id     (moderation)
 * All handlers run behind authMiddleware.verifyToken + isAdmin (see Routes).
 */

const withTransaction = async (res, message, errorCode, action) => {
    let connection;
    try {
        connection = await db.promise().getConnection();
        await connection.beginTransaction();
        const result = await action(connection);
        await connection.commit();
        return result;
    } catch (err) {
        if (connection) {
            try { await connection.rollback(); } catch (e) { console.error('Rollback error:', e); }
        }
        console.error(err);
        return errorResponse(res, 500, message, errorCode);
    } finally {
        connection?.release();
    }
};

const ROLES = ['user', 'admin'];

/* ── Dashboard ──────────────────────────────────────────────────────────── */
const getDashboard = async (_req, res) => {
    try {
        const counts = {};
        for (const item of adminSql.dashboardCounts) {
            const [[{ total }]] = await db.promise().query(item.sql);
            counts[item.key] = total;
        }
        const [reviews] = await db.promise().query(adminSql.selectAdminReviews.replace('LIMIT ? OFFSET ?', 'LIMIT 6'));
        return successResponse(res, 200, 'Dashboard fetched successfully', { counts, recentReviews: reviews });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to fetch dashboard', 'FETCH_DASHBOARD_FAILED');
    }
};

/* ── Trips (all users) ──────────────────────────────────────────────────── */
const getAdminTrips = async (req, res) => {
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = parseInt(req.query.offset, 10) || 0;
    try {
        const [trips, total] = await Promise.all([
            tripOpe.selectAllTripsOpe(limit, offset),
            tripOpe.countAllTripsOpe(),
        ]);
        return successResponse(res, 200, 'Trips fetched successfully', { trips, total });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to fetch trips', 'FETCH_TRIPS_FAILED');
    }
};

const getAdminTripById = async (req, res) => {
    const trip_id = req.params.trip_id;
    try {
        const rows = await tripOpe.selectTripByIdOpe(trip_id);
        if (rows.length === 0) return errorResponse(res, 404, 'Trip not found', 'TRIP_NOT_FOUND');
        const trip = rows[0];
        const [hotels, places, busStops] = await Promise.all([
            tripOpe.selectTripHotelsOpe(trip_id),
            tripOpe.selectTripPlacesOpe(trip_id),
            tripOpe.selectTripBusStopsOpe(trip_id),
        ]);
        return successResponse(res, 200, 'Trip fetched successfully', { trip, hotels, places, busStops });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to fetch trip', 'FETCH_TRIP_FAILED');
    }
};

const deleteAdminTrip = async (req, res) => {
    const trip_id = req.params.trip_id;
    return withTransaction(res, 'Failed to delete trip', 'TRIP_DELETE_FAILED', async (connection) => {
        const [rows] = await connection.query('SELECT trip_id FROM trips WHERE trip_id = ?', [trip_id]);
        if (rows.length === 0) return errorResponse(res, 404, 'Trip not found', 'TRIP_NOT_FOUND');

        await tripOpe.deleteAllTripHotelsOpe(trip_id, connection);
        await tripOpe.deleteAllTripPlacesOpe(trip_id, connection);
        await tripOpe.deleteAllTripBusStopsOpe(trip_id, connection);
        await connection.query('DELETE FROM trips WHERE trip_id = ?', [trip_id]);

        return successResponse(res, 200, 'Trip deleted successfully', { trip_id });
    });
};

/* ── Users ──────────────────────────────────────────────────────────────── */
const getAdminUsers = async (req, res) => {
    const limit = parseInt(req.query.limit, 10) || 100;
    const offset = parseInt(req.query.offset, 10) || 0;
    try {
        const [users] = await db.promise().query(adminSql.selectAllUsers, [limit, offset]);
        const [[{ total }]] = await db.promise().query(adminSql.countAllUsers);
        return successResponse(res, 200, 'Users fetched successfully', { users, total });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to fetch users', 'FETCH_USERS_FAILED');
    }
};

const createAdminUser = async (req, res) => {
    const { name, country, email, password, role } = req.body;
    if (!name || !country || !email || !password) {
        return errorResponse(res, 400, 'name, country, email and password are required', 'MISSING_USER_FIELDS');
    }
    const finalRole = ROLES.includes(role) ? role : 'user';

    return withTransaction(res, 'Failed to create user', 'USER_CREATE_FAILED', async (connection) => {
        const [users] = await connection.execute(userSql.selectUserByEmail, [email]);
        if (users.length > 0) return errorResponse(res, 409, 'User already exists', 'DUPLICATE_EMAIL');

        const passwordHash = await bcrypt.hash(password, 10);
        const [result] = await connection.query(adminSql.insertAdminUser, [name, country, email, passwordHash, finalRole]);

        return successResponse(res, 201, 'User created successfully', {
            user: { id: result.insertId, name, country, email, role: finalRole },
        });
    });
};

const updateAdminUser = async (req, res) => {
    const user_id = parseInt(req.params.user_id, 10);
    const { name, country, email, role, password } = req.body;

    if (user_id !== Number(req.user.userId) && role && !ROLES.includes(role)) {
        return errorResponse(res, 400, 'role must be user or admin', 'INVALID_ROLE');
    }

    try {
        const [users] = await db.promise().execute(userSql.selectUserById, [user_id]);
        if (users.length === 0) return errorResponse(res, 404, 'User not found', 'USER_NOT_FOUND');

        if (email) {
            const [dupes] = await db.promise().execute(userSql.selectUserByEmail, [email]);
            if (dupes.length > 0 && dupes[0].id !== user_id) {
                return errorResponse(res, 409, 'Email is already in use', 'DUPLICATE_EMAIL');
            }
        }

        const current = users[0];
        const newName = name ?? current.name;
        const newCountry = country ?? current.country;
        const newEmail = email ?? current.email;
        const newRole = role ?? current.role;

        let sql = 'UPDATE users SET name=?, country=?, email=?, role=?';
        const params = [newName, newCountry, newEmail, newRole];
        if (password) {
            sql += ', password=?';
            params.push(await bcrypt.hash(password, 10));
        }
        sql += ' WHERE id=?';
        params.push(user_id);

        await db.promise().query(sql, params);

        return successResponse(res, 200, 'User updated successfully', {
            user: { id: user_id, name: newName, country: newCountry, email: newEmail, role: newRole },
        });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to update user', 'USER_UPDATE_FAILED');
    }
};

const deleteAdminUser = async (req, res) => {
    const user_id = parseInt(req.params.user_id, 10);
    if (user_id === Number(req.user.userId)) {
        return errorResponse(res, 400, 'You cannot delete your own account', 'SELF_DELETE_FORBIDDEN');
    }

    return withTransaction(res, 'Failed to delete user', 'USER_DELETE_FAILED', async (connection) => {
        const [users] = await connection.execute(userSql.selectUserById, [user_id]);
        if (users.length === 0) return errorResponse(res, 404, 'User not found', 'USER_NOT_FOUND');

        // Clean up dependent rows (order matters; trips cascade via their join tables)
        await connection.query(adminSql.deleteOtpByUser, [user_id]);
        await connection.query(adminSql.deleteHotelReviewsByUser, [user_id]);
        await connection.query(adminSql.deletePlaceReviewsByUser, [user_id]);
        await connection.query(adminSql.deleteTripItemsByUser, [user_id]);
        await connection.query(adminSql.deleteTripPlacesByUser, [user_id]);
        await connection.query(adminSql.deleteTripBusStopsByUser, [user_id]);
        await connection.query(adminSql.deleteTripsByUser, [user_id]);
        await connection.query(adminSql.deleteUser, [user_id]);

        return successResponse(res, 200, 'User deleted successfully', { user_id });
    });
};

/* ── Reviews (moderation) ───────────────────────────────────────────────── */
const getAdminReviews = async (req, res) => {
    const limit = parseInt(req.query.limit, 10) || 20;
    const offset = parseInt(req.query.offset, 10) || 0;
    try {
        const [reviews] = await db.promise().query(adminSql.selectAdminReviews, [limit, offset]);
        const [[{ total }]] = await db.promise().query(adminSql.countAdminReviews);
        return successResponse(res, 200, 'Reviews fetched successfully', { reviews, total });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to fetch reviews', 'FETCH_REVIEWS_FAILED');
    }
};

const deleteAdminHotelReview = async (req, res) => {
    const review_id = parseInt(req.params.review_id, 10);
    try {
        const [result] = await db.promise().query(adminSql.deleteHotelReview, [review_id]);
        if (result.affectedRows === 0) return errorResponse(res, 404, 'Review not found', 'REVIEW_NOT_FOUND');
        return successResponse(res, 200, 'Hotel review deleted successfully', { review_id });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to delete review', 'REVIEW_DELETE_FAILED');
    }
};

const deleteAdminPlaceReview = async (req, res) => {
    const review_id = parseInt(req.params.review_id, 10);
    try {
        const [result] = await db.promise().query(adminSql.deletePlaceReview, [review_id]);
        if (result.affectedRows === 0) return errorResponse(res, 404, 'Review not found', 'REVIEW_NOT_FOUND');
        return successResponse(res, 200, 'Place review deleted successfully', { review_id });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to delete review', 'REVIEW_DELETE_FAILED');
    }
};

const adminController = {
    getDashboard,
    getAdminTrips,
    getAdminTripById,
    deleteAdminTrip,
    getAdminUsers,
    createAdminUser,
    updateAdminUser,
    deleteAdminUser,
    getAdminReviews,
    deleteAdminHotelReview,
    deleteAdminPlaceReview,
};

export { adminController };
