import db from '../config/mysql.js';
import { tripOpe } from '../repository/tripRepository.js';
import { errorResponse, successResponse } from '../services/response.js';

// All routes require verifyToken (applied at router level in tripRoutes.js).
// req.user.userId is always available here.

// ─── CREATE TRIP ─────────────────────────────────────────────────────────────
// POST /trips/create
//
// Body:
// {
//   "trip_name": "Everest Base Camp",        ← required
//   "start_date": "2025-10-01",              ← optional
//   "end_date":   "2025-10-15",              ← optional
//   "estimated_time": "15 days",             ← optional
//   "estimated_budget": 50000,               ← optional
//   "hotels":   [{ hotel_id, check_in?, check_out?, visit_order? }],
//   "places":   [{ place_id, visit_order? }],
//   "busStops": [{ bus_stop_id, stop_order? }]
// }
const createTrip = async (req, res) => {
    const { trip_name, hotels = [], places = [], busStops = [] } = req.body;

    if (!trip_name) {
        return errorResponse(res, 400, "trip_name is required", "MISSING_TRIP_NAME");
    }

    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();


        const result = await tripOpe.insertTripOpe(req, connection);
        const trip_id = result.insertId;

        if (hotels.length > 0) {
            const hotelRows = hotels.map((h, i) => [
                trip_id,
                h.hotel_id,
                h.check_in  || null,
                h.check_out || null,
                h.visit_order ?? i + 1
            ]);
            await tripOpe.insertTripHotelsOpe(hotelRows, connection);
        }

        if (places.length > 0) {
            const placeRows = places.map((p, i) => [
                trip_id,
                p.place_id,
                p.visit_order ?? i + 1
            ]);
            await tripOpe.insertTripPlacesOpe(placeRows, connection);
        }

        
        if (busStops.length > 0) {
            const stopRows = busStops.map((b, i) => [
                trip_id,
                b.bus_stop_id,
                b.stop_order ?? i + 1
            ]);
            await tripOpe.insertTripBusStopsOpe(stopRows, connection);
        }

        await connection.commit();

        return successResponse(res, 201, "Trip created successfully", { trip_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }
        return errorResponse(res, 500, "Failed to create trip", "TRIP_CREATE_FAILED");
    } finally {
        connection.release();
    }
};


const updateTrip = async (req, res) => {
    const trip_id = req.params.trip_id;
    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();

        const result = await tripOpe.updateTripOpe(req, connection);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Trip not found or access denied", "TRIP_NOT_FOUND");
        }

        await connection.commit();

        return successResponse(res, 200, "Trip updated successfully", { trip_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }
        return errorResponse(res, 500, "Failed to update trip", "TRIP_UPDATE_FAILED");
    } finally {
        connection.release();
    }
};
 

const deleteTrip = async (req, res) => {
    const trip_id = req.params.trip_id;
    const user_id = req.user.userId;
    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();

        // Ownership check — user can only delete their own trip
        const [rows] = await connection.query(
            'SELECT trip_id FROM trips WHERE trip_id = ? AND user_id = ?',
            [trip_id, user_id]
        );

        if (rows.length === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Trip not found or access denied", "TRIP_NOT_FOUND");
        }

        // Explicit cleanup (FK ON DELETE CASCADE also handles this)
        await tripOpe.deleteAllTripHotelsOpe(trip_id, connection);
        await tripOpe.deleteAllTripPlacesOpe(trip_id, connection);
        await tripOpe.deleteAllTripBusStopsOpe(trip_id, connection);

        await tripOpe.deleteTripOpe(trip_id, user_id, connection);

        await connection.commit();

        return successResponse(res, 200, "Trip deleted successfully", { trip_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }
        return errorResponse(res, 500, "Failed to delete trip", "TRIP_DELETE_FAILED");
    } finally {
        connection.release();
    }
};


const getMyTrips = async (req, res) => {
    const user_id = req.user.userId;
    const limit  = parseInt(req.query.limit)  || 10;
    const offset = parseInt(req.query.offset) || 0;

    try {
        const [trips, total] = await Promise.all([
            tripOpe.selectTripsByUserOpe(user_id, limit, offset),
            tripOpe.countTripsByUserOpe(user_id),
        ]);
        return successResponse(res, 200, "Trips fetched successfully", { trips, total });
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch trips", "FETCH_TRIPS_FAILED");
    }
};


const getTripById = async (req, res) => {
    const trip_id = req.params.trip_id;
    const user_id = req.user.userId;

    try {
        const rows = await tripOpe.selectTripByIdOpe(trip_id);

        if (rows.length === 0) {
            return errorResponse(res, 404, "Trip not found", "TRIP_NOT_FOUND");
        }

        const trip = rows[0];

        
        if (trip.user_id !== user_id) {
            return errorResponse(res, 403, "Access denied", "ACCESS_DENIED");
        }

        
        const [hotels, places, busStops] = await Promise.all([
            tripOpe.selectTripHotelsOpe(trip_id),
            tripOpe.selectTripPlacesOpe(trip_id),
            tripOpe.selectTripBusStopsOpe(trip_id)
        ]);

        return successResponse(res, 200, "Trip fetched successfully", {
            trip,
            hotels,
            places,
            busStops
        });

    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch trip", "FETCH_TRIP_FAILED");
    }
};

const addHotelsToTrip = async (req, res) => {
    const trip_id = req.params.trip_id;
    const user_id = req.user.userId;
    const { hotels = [] } = req.body;

    if (hotels.length === 0) {
        return errorResponse(res, 400, "hotels array is required", "MISSING_HOTELS");
    }

    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.query(
            'SELECT trip_id FROM trips WHERE trip_id = ? AND user_id = ?',
            [trip_id, user_id]
        );

        if (rows.length === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Trip not found or access denied", "TRIP_NOT_FOUND");
        }

        
        const hotelRows = hotels.map((h, i) => [
            trip_id,
            h.hotel_id,
            h.check_in  || null,
            h.check_out || null,
            h.visit_order ?? i + 1
        ]);

        await tripOpe.insertTripHotelsOpe(hotelRows, connection);

        await connection.commit();

        return successResponse(res, 201, "Hotels added to trip", { trip_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }
        return errorResponse(res, 500, "Failed to add hotels to trip", "ADD_HOTEL_TRIP_FAILED");
    } finally {
        connection.release();
    }
};


const removeHotelFromTrip = async (req, res) => {
    const { trip_id, hotel_id } = req.params;
    const user_id = req.user.userId;
    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.query(
            'SELECT trip_id FROM trips WHERE trip_id = ? AND user_id = ?',
            [trip_id, user_id]
        );

        if (rows.length === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Trip not found or access denied", "TRIP_NOT_FOUND");
        }

        const result = await tripOpe.deleteTripHotelOpe(trip_id, hotel_id, connection);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Hotel not found in this trip", "HOTEL_NOT_IN_TRIP");
        }

        await connection.commit();

        return successResponse(res, 200, "Hotel removed from trip", { trip_id, hotel_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }
        return errorResponse(res, 500, "Failed to remove hotel from trip", "REMOVE_HOTEL_TRIP_FAILED");
    } finally {
        connection.release();
    }
};


const addPlacesToTrip = async (req, res) => {
    const trip_id = req.params.trip_id;
    const user_id = req.user.userId;
    const { places = [] } = req.body;

    if (places.length === 0) {
        return errorResponse(res, 400, "places array is required", "MISSING_PLACES");
    }

    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.query(
            'SELECT trip_id FROM trips WHERE trip_id = ? AND user_id = ?',
            [trip_id, user_id]
        );

        if (rows.length === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Trip not found or access denied", "TRIP_NOT_FOUND");
        }

     
        const placeRows = places.map((p, i) => [
            trip_id,
            p.place_id,
            p.visit_order ?? i + 1
        ]);

        await tripOpe.insertTripPlacesOpe(placeRows, connection);

        await connection.commit();

        return successResponse(res, 201, "Places added to trip", { trip_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }
        return errorResponse(res, 500, "Failed to add places to trip", "ADD_PLACE_TRIP_FAILED");
    } finally {
        connection.release();
    }
};


const removePlaceFromTrip = async (req, res) => {
    const { trip_id, place_id } = req.params;
    const user_id = req.user.userId;
    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.query(
            'SELECT trip_id FROM trips WHERE trip_id = ? AND user_id = ?',
            [trip_id, user_id]
        );

        if (rows.length === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Trip not found or access denied", "TRIP_NOT_FOUND");
        }

        const result = await tripOpe.deleteTripPlaceOpe(trip_id, place_id, connection);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Place not found in this trip", "PLACE_NOT_IN_TRIP");
        }

        await connection.commit();

        return successResponse(res, 200, "Place removed from trip", { trip_id, place_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }
        return errorResponse(res, 500, "Failed to remove place from trip", "REMOVE_PLACE_TRIP_FAILED");
    } finally {
        connection.release();
    }
};

const addBusStopsToTrip = async (req, res) => {
    const trip_id = req.params.trip_id;
    const user_id = req.user.userId;
    const { busStops = [] } = req.body;

    if (busStops.length === 0) {
        return errorResponse(res, 400, "busStops array is required", "MISSING_BUSSTOPS");
    }

    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.query(
            'SELECT trip_id FROM trips WHERE trip_id = ? AND user_id = ?',
            [trip_id, user_id]
        );

        if (rows.length === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Trip not found or access denied", "TRIP_NOT_FOUND");
        }

        const stopRows = busStops.map((b, i) => [
            trip_id,
            b.bus_stop_id,
            b.stop_order ?? i + 1
        ]);

        await tripOpe.insertTripBusStopsOpe(stopRows, connection);

        await connection.commit();

        return successResponse(res, 201, "Bus stops added to trip", { trip_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }
        return errorResponse(res, 500, "Failed to add bus stops to trip", "ADD_BUSSTOP_TRIP_FAILED");
    } finally {
        connection.release();
    }
};


const removeBusStopFromTrip = async (req, res) => {
    const { trip_id, bus_stop_id } = req.params;
    const user_id = req.user.userId;
    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.query(
            'SELECT trip_id FROM trips WHERE trip_id = ? AND user_id = ?',
            [trip_id, user_id]
        );

        if (rows.length === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Trip not found or access denied", "TRIP_NOT_FOUND");
        }

        const result = await tripOpe.deleteTripBusStopOpe(trip_id, bus_stop_id, connection);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Bus stop not found in this trip", "BUSSTOP_NOT_IN_TRIP");
        }

        await connection.commit();

        return successResponse(res, 200, "Bus stop removed from trip", { trip_id, bus_stop_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }
        return errorResponse(res, 500, "Failed to remove bus stop from trip", "REMOVE_BUSSTOP_TRIP_FAILED");
    } finally {
        connection.release();
    }
};

const tripController = {
    createTrip,
    updateTrip,
    deleteTrip,
    getMyTrips,
    getTripById,
    addHotelsToTrip,
    removeHotelFromTrip,
    addPlacesToTrip,
    removePlaceFromTrip,
    addBusStopsToTrip,
    removeBusStopFromTrip
};

export { tripController };
