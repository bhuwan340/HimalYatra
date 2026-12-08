import { busStopOpe } from '../repository/busStopRepository.js';
import db from '../config/mysql.js';
import { errorResponse, successResponse } from '../services/response.js';

const normaliseDestinations = (destinations = []) => {
    if (!Array.isArray(destinations)) {
        throw new Error('destinations must be an array');
    }

    return destinations.map((destination) => {
        const destination_name = destination?.destination_name?.trim();
        if (!destination_name) {
            throw new Error('Each destination requires destination_name');
        }
        return { destination_id: destination.destination_id, destination_name };
    });
};

const addDestinationsToBusStops = async (busStops) => Promise.all(
    busStops.map(async (busStop) => ({
        ...busStop,
        destinations: await busStopOpe.selectDestinationsByBusStopOpe(busStop.bus_stop_id)
    }))
);

const addBusStop = async (req, res) => {
    let connection;
    try {
        const destinations = normaliseDestinations(req.body.destinations);
        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        const rows = await busStopOpe.insertBus_Stop(req, connection);
        const bus_stop_id = rows.insertId;
        await busStopOpe.insertDestinationsOpe(bus_stop_id, destinations, connection);
        await connection.commit();

        return successResponse(res, 201, 'Bus stop added successfully', {
            bus_stop_id,
            destinations: await busStopOpe.selectDestinationsByBusStopOpe(bus_stop_id)
        });
    } catch (err) {
        if (connection) await connection.rollback();
        console.error(err);
        const isValidationError = err.message.includes('destination');
        return errorResponse(
            res,
            isValidationError ? 400 : 500,
            isValidationError ? err.message : 'Failed to add bus stop',
            isValidationError ? 'INVALID_DESTINATIONS' : 'BUS_STOP_CREATE_FAILED'
        );
    } finally {
        connection?.release();
    }
};

const deleteBusStop = async (req, res) => {
    const { bus_stop_id } = req.params;
    let connection;
    try {
        connection = await db.promise().getConnection();
        await connection.beginTransaction();
        const result = await busStopOpe.deleteBus_stopSql(bus_stop_id, connection);
        if (result.affectedRows === 0) {
            await connection.rollback();
            return errorResponse(res, 404, 'Bus stop not found', 'BUS_STOP_NOT_FOUND');
        }
        await connection.commit();
        return successResponse(res, 200, 'Bus stop deleted successfully', { bus_stop_id });
    } catch (err) {
        if (connection) await connection.rollback();
        console.error(err);
        return errorResponse(res, 500, 'Failed to delete bus stop', 'BUS_STOP_DELETE_FAILED');
    } finally {
        connection?.release();
    }
};

const updateBusStop = async (req, res) => {
    const { bus_stop_id } = req.params;
    let connection;
    try {
        const destinations = normaliseDestinations(req.body.destinations);
        connection = await db.promise().getConnection();
        await connection.beginTransaction();
        const result = await busStopOpe.updateBus_stopSql(req, connection);
        if (result.affectedRows === 0) {
            await connection.rollback();
            return errorResponse(res, 404, 'Bus stop not found', 'BUS_STOP_NOT_FOUND');
        }

        const existingDestinations = destinations.filter((destination) => destination.destination_id);
        const newDestinations = destinations.filter((destination) => !destination.destination_id);
        for (const destination of existingDestinations) {
            const updateResult = await busStopOpe.updateDestinationOpe(
                bus_stop_id,
                destination.destination_id,
                destination.destination_name,
                connection
            );
            if (updateResult.affectedRows === 0) {
                throw new Error('Destination does not belong to this bus stop');
            }
        }
        await busStopOpe.insertDestinationsOpe(bus_stop_id, newDestinations, connection);
        await connection.commit();

        return successResponse(res, 200, 'Bus stop updated successfully', {
            bus_stop_id,
            destinations: await busStopOpe.selectDestinationsByBusStopOpe(bus_stop_id)
        });
    } catch (err) {
        if (connection) await connection.rollback();
        console.error(err);
        const isValidationError = err.message.includes('destination') || err.message.includes('Destination');
        return errorResponse(
            res,
            isValidationError ? 400 : 500,
            isValidationError ? err.message : 'Failed to update bus stop',
            isValidationError ? 'INVALID_DESTINATIONS' : 'BUS_STOP_UPDATE_FAILED'
        );
    } finally {
        connection?.release();
    }
};

const selectAllBusStop = async (req, res) => {
    const limit = Number(req.query.limit) || 10;
    const offset = Number(req.query.offset) || 0;
    try {
        const result = await busStopOpe.selectAllBusStopSql(limit, offset);
        const [[{ total }]] = await db.promise().query('SELECT COUNT(*) AS total FROM bus_stop');
        return successResponse(res, 200, 'Bus stops fetched successfully', { busStops: await addDestinationsToBusStops(result), total });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to fetch bus stops', 'FETCH_BUS_STOPS_FAILED');
    }
};

/**
 * Combined filters + sorting + pagination metadata (missing-API resolution).
 * Query params: city, name, sort, order, limit, offset. Returns { busStops, total }.
 */
const selectBusStops = async (req, res) => {
    try {
        const { rows, total } = await busStopOpe.selectBusStopsFilteredSql(req.query);
        return successResponse(res, 200, 'Bus stops fetched successfully', { busStops: await addDestinationsToBusStops(rows), total });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to fetch bus stops', 'FETCH_BUS_STOPS_FAILED');
    }
};

const selectBusStopById = async (req, res) => {
    const { bus_stop_id } = req.params;
    try {
        const result = await busStopOpe.selectBusStopByIdSql(bus_stop_id);
        if (result.length === 0) return errorResponse(res, 404, 'Bus stop not found', 'BUS_STOP_NOT_FOUND');
        const [busStop] = await addDestinationsToBusStops(result);
        return successResponse(res, 200, 'Bus stop fetched successfully', busStop);
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to fetch bus stop', 'FETCH_BUS_STOP_FAILED');
    }
};

const selectBusStopByCity = async (req, res) => {
    const { city } = req.params;
    const limit = Number(req.query.limit) || 10;
    const offset = Number(req.query.offset) || 0;
    try {
        const result = await busStopOpe.selectBusStopByCitySql(city, limit, offset);
        return successResponse(res, 200, 'Bus stops fetched successfully', await addDestinationsToBusStops(result));
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to fetch bus stops', 'FETCH_BUS_STOPS_FAILED');
    }
};

const searchBusStopByName = async (req, res) => {
    const { name } = req.query;
    const limit = Number(req.query.limit) || 10;
    const offset = Number(req.query.offset) || 0;
    try {
        const result = await busStopOpe.selectBusStopByNameSql(name, limit, offset);
        return successResponse(res, 200, 'Bus stops fetched successfully', await addDestinationsToBusStops(result));
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to fetch bus stops', 'FETCH_BUS_STOPS_FAILED');
    }
};

const busStopController = {
    addBusStop,
    deleteBusStop,
    updateBusStop,
    selectAllBusStop,
    selectBusStopById,
    selectBusStopByCity,
    searchBusStopByName,
    selectBusStops
};

export { busStopController };
