import db from '../config/mysql.js';
import { busStopSql } from '../sql/busStopSql.js';
import { buildBusStopFilters } from '../sql/filterSql.js';

// Each operation accepts an optional 'connection' so transactional callers
// can pass their dedicated connection.

const insertBus_Stop = async (req, connection) => {
    const { name, city, address, contact, latitude, longitude } = req.body;
    const conn = connection || db.promise();
    const [rows] = await conn.query(busStopSql.insertBusStop, [
        name, city, address, contact, latitude, longitude
    ]);
    return rows;
};

const deleteBus_stopSql = async (bus_stop_id, connection) => {
    const conn = connection || db.promise();
    const [result] = await conn.query(busStopSql.deleteBusStop, [bus_stop_id]);
    return result;
};

const updateBus_stopSql = async (req, connection) => {
    const { name, city, address, contact, latitude, longitude } = req.body;
    const bus_stop_id = Number(req.params.bus_stop_id);
    const conn = connection || db.promise();
    const [result] = await conn.query(busStopSql.updateBusStop, [
        name, city, address, contact, latitude, longitude, bus_stop_id
    ]);
    return result;
};

const selectAllBusStopSql = async (limit, offset) => {
    const [result] = await db.promise().query(busStopSql.selectAllBusStop, [limit, offset]);
    return result;
};

const selectBusStopByIdSql = async (bus_stop_id) => {
    const [result] = await db.promise().query(busStopSql.selectBusStopById, [bus_stop_id]);
    return result;
};

const selectBusStopByCitySql = async (city, limit, offset) => {
    const [result] = await db.promise().query(busStopSql.selectBusStopByCity, [city, limit, offset]);
    return result;
};

const selectBusStopByNameSql = async (name, limit, offset) => {
    const searchTerm = `%${name}%`;
    const [result] = await db.promise().query(busStopSql.searchBusStopByName, [searchTerm, limit, offset]);
    return result;
};



const selectBusStopsFilteredSql = async (reqQuery) => {
    const f = buildBusStopFilters(reqQuery || {});
    const [rows] = await db.promise().query(f.listSql, f.fullParams);
    const [[{ total }]] = await db.promise().query(f.countSql, f.params);
    return { rows, total };
};

const insertDestinationsOpe = async (bus_stop_id, destinations, connection) => {
    if (!destinations.length) return;
    const conn = connection || db.promise();
    const rows = destinations.map(({ destination_name }) => [bus_stop_id, destination_name]);
    const [result] = await conn.query(busStopSql.insertDestinations, [rows]);
    return result;
};

const updateDestinationOpe = async (bus_stop_id, destination_id, destination_name, connection) => {
    const conn = connection || db.promise();
    const [result] = await conn.query(busStopSql.updateDestination, [
        destination_name,
        destination_id,
        bus_stop_id
    ]);
    return result;
};

const selectDestinationsByBusStopOpe = async (bus_stop_id, connection) => {
    const conn = connection || db.promise();
    const [destinations] = await conn.query(busStopSql.selectDestinationsByBusStop, [bus_stop_id]);
    return destinations;
};

const busStopOpe = {
    insertBus_Stop,
    deleteBus_stopSql,
    selectAllBusStopSql,
    selectBusStopByIdSql,
    selectBusStopByCitySql,
    updateBus_stopSql,
    selectBusStopByNameSql,
    selectBusStopsFilteredSql,
    insertDestinationsOpe,
    updateDestinationOpe,
    selectDestinationsByBusStopOpe
};

export { busStopOpe };
