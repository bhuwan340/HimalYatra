const insertBusStop=`
            INSERT INTO bus_stop
            (name,city,adderss,contact_no,latitude,longitude)
            VALUES (?, ?, ?, ?, ?, ?)`

const deleteBusStop='DELETE FROM bus_stop WHERE bus_stop_id=?'

const updateBusStop=`
            UPDATE bus_stop 
            SET name=?,city=?,adderss=?,contact_no=?,latitude=?,longitude =? 
            WHERE bus_stop_id=?;`

const selectAllBusStop='SELECT * FROM bus_stop LIMIT ? OFFSET ?'

const selectBusStopById='SELECT * FROM bus_stop WHERE bus_stop_id=?'

const selectBusStopByCity='SELECT * FROM bus_stop WHERE city=? LIMIT ? OFFSET ?'

const searchBusStopByName='SELECT * FROM bus_stop WHERE name LIKE ? LIMIT ? OFFSET ?'

const insertDestinations = `
    INSERT INTO destination (bus_stop_id, destination_name)
    VALUES ?
`;

const updateDestination = `
    UPDATE destination
    SET destination_name = ?
    WHERE destination_id = ? AND bus_stop_id = ?
`;

const selectDestinationsByBusStop = `
    SELECT destination_id, bus_stop_id, destination_name
    FROM destination
    WHERE bus_stop_id = ?
    ORDER BY destination_id ASC
`;

const busStopSql={
    insertBusStop,
    deleteBusStop,
    updateBusStop,
    selectAllBusStop,
    selectBusStopById,
    selectBusStopByCity,
    searchBusStopByName,
    insertDestinations,
    updateDestination,
    selectDestinationsByBusStop
}

export{busStopSql};
