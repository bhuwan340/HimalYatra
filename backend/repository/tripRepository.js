import db from '../config/mysql.js';
import { tripSql } from '../sql/tripSql.js';


const insertTripOpe = async (req, connection) => {
    const {
        trip_name,
        start_date,
        end_date,
        estimated_time,
        estimated_budget
    } = req.body;

    const user_id = req.user.userId; 

    const conn = connection || db.promise();
    const [result] = await conn.query(tripSql.insertTrip, [
        user_id,
        trip_name,
        start_date       || null,
        end_date         || null,
        estimated_time   || null,
        estimated_budget || null
    ]);
    return result;
};

const updateTripOpe = async (req, connection) => {
    const trip_id = req.params.trip_id;
    const user_id = req.user.userId;
    const {
        trip_name,
        start_date,
        end_date,
        estimated_time,
        estimated_budget,
        status
    } = req.body;

    const conn = connection || db.promise();
    const [result] = await conn.query(tripSql.updateTrip, [
        trip_name,
        start_date       || null,
        end_date         || null,
        estimated_time   || null,
        estimated_budget || null,
        status           || 'planned',
        trip_id,
        user_id   
    ]);
    return result;
};

const deleteTripOpe = async (trip_id, user_id, connection) => {
    const conn = connection || db.promise();
    const [result] = await conn.query(tripSql.deleteTrip, [trip_id, user_id]);
    return result;
};

const selectTripsByUserOpe = async (user_id, limit, offset) => {
    const [rows] = await db.promise().query(tripSql.selectTripsByUser, [user_id, limit, offset]);
    return rows;
};

const countTripsByUserOpe = async (user_id) => {
    const [[{ total }]] = await db.promise().query(tripSql.countTripsByUser, [user_id]);
    return total;
};

/** Admin: every user's trips with owner info + real total (missing-API resolution). */
const selectAllTripsOpe = async (limit, offset) => {
    const [rows] = await db.promise().query(tripSql.selectAllTrips, [limit, offset]);
    return rows;
};

const countAllTripsOpe = async () => {
    const [[{ total }]] = await db.promise().query(tripSql.countAllTrips);
    return total;
};

const selectTripByIdOpe = async (trip_id) => {
    const [rows] = await db.promise().query(tripSql.selectTripById, [trip_id]);
    return rows;
};

const insertTripHotelsOpe = async (hotelRows, connection) => {
    if (!hotelRows || hotelRows.length === 0) return;
    const conn = connection || db.promise();
    const [result] = await conn.query(tripSql.insertTripHotel, [hotelRows]);
    return result;
};

const deleteTripHotelOpe = async (trip_id, hotel_id, connection) => {
    const conn = connection || db.promise();
    const [result] = await conn.query(tripSql.deleteTripHotel, [trip_id, hotel_id]);
    return result;
};

const deleteAllTripHotelsOpe = async (trip_id, connection) => {
    const conn = connection || db.promise();
    await conn.query(tripSql.deleteAllTripHotels, [trip_id]);
};

const selectTripHotelsOpe = async (trip_id) => {
    const [rows] = await db.promise().query(tripSql.selectTripHotels, [trip_id]);
    return rows;
};


const insertTripPlacesOpe = async (placeRows, connection) => {
    if (!placeRows || placeRows.length === 0) return;
    const conn = connection || db.promise();
    const [result] = await conn.query(tripSql.insertTripPlace, [placeRows]);
    return result;
};

const deleteTripPlaceOpe = async (trip_id, place_id, connection) => {
    const conn = connection || db.promise();
    const [result] = await conn.query(tripSql.deleteTripPlace, [trip_id, place_id]);
    return result;
};

const deleteAllTripPlacesOpe = async (trip_id, connection) => {
    const conn = connection || db.promise();
    await conn.query(tripSql.deleteAllTripPlaces, [trip_id]);
};

const selectTripPlacesOpe = async (trip_id) => {
    const [rows] = await db.promise().query(tripSql.selectTripPlaces, [trip_id]);
    return rows;
};



const insertTripBusStopsOpe = async (stopRows, connection) => {
    if (!stopRows || stopRows.length === 0) return;
    const conn = connection || db.promise();
    const [result] = await conn.query(tripSql.insertTripBusStop, [stopRows]);
    return result;
};

const deleteTripBusStopOpe = async (trip_id, bus_stop_id, connection) => {
    const conn = connection || db.promise();
    const [result] = await conn.query(tripSql.deleteTripBusStop, [trip_id, bus_stop_id]);
    return result;
};

const deleteAllTripBusStopsOpe = async (trip_id, connection) => {
    const conn = connection || db.promise();
    await conn.query(tripSql.deleteAllTripBusStops, [trip_id]);
};

const selectTripBusStopsOpe = async (trip_id) => {
    const [rows] = await db.promise().query(tripSql.selectTripBusStops, [trip_id]);
    return rows;
};

const tripOpe = {
   
    insertTripOpe,
    updateTripOpe,
    deleteTripOpe,
    selectTripsByUserOpe,
    countTripsByUserOpe,
    selectAllTripsOpe,
    countAllTripsOpe,
    selectTripByIdOpe,
  
    insertTripHotelsOpe,
    deleteTripHotelOpe,
    deleteAllTripHotelsOpe,
    selectTripHotelsOpe,
   
    insertTripPlacesOpe,
    deleteTripPlaceOpe,
    deleteAllTripPlacesOpe,
    selectTripPlacesOpe,
    
    insertTripBusStopsOpe,
    deleteTripBusStopOpe,
    deleteAllTripBusStopsOpe,
    selectTripBusStopsOpe
};

export { tripOpe };
