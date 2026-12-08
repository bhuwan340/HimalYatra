const insertPlace = `
    INSERT INTO place
    (name, city, address, latitude, longitude, description, rating, category)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

const insertPlaceImg = `
    INSERT INTO place_images
    (public_id, place_id, image_url)
    VALUES ?
`; // One ? accepts array of [public_id, place_id, image_url] rows

const updatePlace = `
    UPDATE place
    SET name=?, city=?, address=?, latitude=?, longitude=?, description=?, rating=?, category=?
    WHERE place_id=?;
`;

const selectAllPlace = 'SELECT * FROM place LIMIT ? OFFSET ?'; // FIX: added LIMIT/OFFSET

const selectPlaceById = 'SELECT * FROM place WHERE place_id=?';

const selectPlaceByCity = 'SELECT * FROM place WHERE city=? LIMIT ? OFFSET ?';

const selectPlaceByRating = 'SELECT * FROM place ORDER BY rating DESC LIMIT ? OFFSET ?';

const selectPlaceByCategory = 'SELECT * FROM place WHERE category=? LIMIT ? OFFSET ?';

const searchPlaceByName = 'SELECT * FROM place WHERE name LIKE ? LIMIT ? OFFSET ?';

const deletePlace = 'DELETE FROM place WHERE place_id=?';

const selectPlaceImgById = 'SELECT * FROM place_images WHERE place_id=?';

const selectPlaceImageById = 'SELECT * FROM place_images WHERE image_id=? AND place_id=?';

const deletePlaceImg = 'DELETE FROM place_images WHERE image_id=? AND place_id=?';

const deletePlaceImgByPlaceId = 'DELETE FROM place_images WHERE place_id=?'; // FIX: used by deletePlaceImgSql

const placeSql = {
    insertPlace,
    selectAllPlace,
    selectPlaceById,
    deletePlace,
    insertPlaceImg,
    selectPlaceImgById,
    selectPlaceImageById,
    selectPlaceByCity,
    selectPlaceByCategory,
    selectPlaceByRating,
    searchPlaceByName,
    deletePlaceImg,
    deletePlaceImgByPlaceId,
    updatePlace
};

export { placeSql };
