

const insertTrip = `
    INSERT INTO trips (user_id, trip_name, start_date, end_date, estimated_time, estimated_budget)
    VALUES (?, ?, ?, ?, ?, ?)
`;

const updateTrip = `
    UPDATE trips
    SET trip_name        = ?,
        start_date       = ?,
        end_date         = ?,
        estimated_time   = ?,
        estimated_budget = ?,
        status           = ?
    WHERE trip_id = ? AND user_id = ?
`;

const deleteTrip = `DELETE FROM trips WHERE trip_id = ? AND user_id = ?`;

const selectTripsByUser = `
    SELECT *
    FROM trips
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
`;

const countTripsByUser = 'SELECT COUNT(*) AS total FROM trips WHERE user_id = ?';

const selectAllTrips = `
    SELECT t.*, u.name AS user_name, u.email AS user_email
    FROM trips t
    JOIN users u ON t.user_id = u.id
    ORDER BY t.created_at DESC
    LIMIT ? OFFSET ?
`;

const countAllTrips = 'SELECT COUNT(*) AS total FROM trips';

const selectTripById = `SELECT * FROM trips WHERE trip_id = ?`;



const insertTripHotel = `
    INSERT INTO trip_hotels (trip_id, hotel_id, check_in, check_out, visit_order)
    VALUES ?
`;

const deleteTripHotel = `
    DELETE FROM trip_hotels WHERE trip_id = ? AND hotel_id = ?
`;

const deleteAllTripHotels = `DELETE FROM trip_hotels WHERE trip_id = ?`;

const selectTripHotels = `
    SELECT th.id, th.trip_id, th.hotel_id, th.check_in, th.check_out, th.visit_order,
           h.name AS hotel_name, h.city, h.address, h.contact,
           h.hotel_category, h.price_category, h.min_price, h.max_price, h.rating
    FROM trip_hotels th
    JOIN hotels h ON th.hotel_id = h.hotel_id
    WHERE th.trip_id = ?
    ORDER BY th.visit_order ASC
`;


const insertTripPlace = `
    INSERT INTO trip_places (trip_id, place_id, visit_order)
    VALUES ?
`;

const deleteTripPlace = `
    DELETE FROM trip_places WHERE trip_id = ? AND place_id = ?
`;

const deleteAllTripPlaces = `DELETE FROM trip_places WHERE trip_id = ?`;

const selectTripPlaces = `
    SELECT tp.id, tp.trip_id, tp.place_id, tp.visit_order,
           p.name AS place_name, p.city, p.address,
           p.description, p.rating, p.category
    FROM trip_places tp
    JOIN place p ON tp.place_id = p.place_id
    WHERE tp.trip_id = ?
    ORDER BY tp.visit_order ASC
`;

const insertTripBusStop = `
    INSERT INTO trip_bus_stops (trip_id, bus_stop_id, stop_order)
    VALUES ?
`;

const deleteTripBusStop = `
    DELETE FROM trip_bus_stops WHERE trip_id = ? AND bus_stop_id = ?
`;

const deleteAllTripBusStops = `DELETE FROM trip_bus_stops WHERE trip_id = ?`;

const selectTripBusStops = `
    SELECT tb.id, tb.trip_id, tb.bus_stop_id, tb.stop_order,
           bs.name AS stop_name, bs.city, bs.adderss AS address, bs.contact_no
    FROM trip_bus_stops tb
    JOIN bus_stop bs ON tb.bus_stop_id = bs.bus_stop_id
    WHERE tb.trip_id = ?
    ORDER BY tb.stop_order ASC
`;

const tripSql = {

    insertTrip,
    updateTrip,
    deleteTrip,
    selectTripsByUser,
    countTripsByUser,
    selectAllTrips,
    countAllTrips,
    selectTripById,

    insertTripHotel,
    deleteTripHotel,
    deleteAllTripHotels,
    selectTripHotels,

    insertTripPlace,
    deleteTripPlace,
    deleteAllTripPlaces,
    selectTripPlaces,

    insertTripBusStop,
    deleteTripBusStop,
    deleteAllTripBusStops,
    selectTripBusStops
};

export { tripSql };
