import { placeSql } from '../sql/palceSql.js';
import db from '../config/mysql.js';
import { buildPlaceFilters } from '../sql/filterSql.js';

const insertPlaceSql = async (req, connection) => {
    const {
        name,
        city,
        address,
        latitude,
        longitude,
        description,
        rating,
        category
    } = req.body;

    console.log("executing the query", req.body);
    const conn = connection || db.promise();
    const [rows] = await conn.query(placeSql.insertPlace, [
        name, city, address, latitude, longitude, description, rating, category
    ]);
    console.log("executing the query", rows);
    return rows;
};

const insertPlaceImgSql = async (imageData, connection) => {
    if (imageData.length > 0) {
        const conn = connection || db.promise();
        await conn.query(placeSql.insertPlaceImg, [imageData]);
    }
};

const selectPalceSql = async (place_id, connection) => {
    const conn = connection || db.promise();
    const [images] = await conn.query(placeSql.selectPlaceImgById, [place_id]);
    return images.map(image => image.public_id);
};

const selectPlaceImgOpe = async (place_id, connection) => {
    const conn = connection || db.promise();
    const [images] = await conn.query(placeSql.selectPlaceImgById, [place_id]);
    return images;
};

const selectPlaceImageByIdOpe = async (image_id, place_id, connection) => {
    const conn = connection || db.promise();
    const [images] = await conn.query(placeSql.selectPlaceImageById, [image_id, place_id]);
    return images;
};

const deletPlaceSql = async (place_id, connection) => {
    const conn = connection || db.promise();
    const [result] = await conn.query(placeSql.deletePlace, [place_id]);
    return result;
};


const deletePlaceImgSql = async (place_id, connection) => {
    const conn = connection || db.promise();
    const [result] = await conn.query(placeSql.deletePlaceImgByPlaceId, [place_id]);
    return result;
};

const deletePlaceImageOpe = async (image_id, place_id, connection) => {
    const conn = connection || db.promise();
    const [result] = await conn.query(placeSql.deletePlaceImg, [image_id, place_id]);
    return result;
};

const updatePalceSql = async (req, connection) => {
    const place_id = req.params.place_id;
    const {
        name,
        city,
        address,
        latitude,
        longitude,
        description,
        rating,
        category
    } = req.body;

    const conn = connection || db.promise();
    const [result] = await conn.query(placeSql.updatePlace, [
        name, city, address, latitude, longitude, description, rating, category, place_id
    ]);
    return result;
};

const selectPalceSqlById = async (place_id, connection) => {
    const conn = connection || db.promise();
    const [result] = await conn.query(placeSql.selectPlaceById, [place_id]);
    return result;
};

const selectPlaceByCitySql = async (city, limit, offset) => {
    const [result] = await db.promise().query(placeSql.selectPlaceByCity, [city, limit, offset]);
    return result;
};

const selectPlaceByRatingSql = async (limit, offset) => {
    const [result] = await db.promise().query(placeSql.selectPlaceByRating, [limit, offset]);
    return result;
};

const selectPlaceByCategorySql = async (category, limit, offset) => {
    const [result] = await db.promise().query(placeSql.selectPlaceByCategory, [category, limit, offset]);
    return result;
};

const selectAllPlaceSql = async (limit, offset) => {
    const [result] = await db.promise().query(placeSql.selectAllPlace, [limit, offset]);
    return result;
};

const searchPlaceByNameSql = async (name, limit, offset) => {
    const searchTerm = `%${name}%`;
    const [result] = await db.promise().query(placeSql.searchPlaceByName, [searchTerm, limit, offset]);
    console.log("searchPlaceByNameSql result:", result);
    return result;
};

/**
 * Combined filters + sorting + pagination metadata (missing-API resolution).
 * Query params: city, category, min_rating, name, sort, order, limit, offset.
 * Returns { rows, total }.
 */
const selectPlacesFilteredSql = async (reqQuery) => {
    const f = buildPlaceFilters(reqQuery || {});
    const [rows] = await db.promise().query(f.listSql, f.fullParams);
    const [[{ total }]] = await db.promise().query(f.countSql, f.params);
    return { rows, total };
};

const placeOpe = {
    insertPlaceSql,
    insertPlaceImgSql,
    selectPalceSqlById,
    selectPlaceByCitySql,
    selectPlaceByRatingSql,
    selectPlaceByCategorySql,
    selectAllPlaceSql,
    selectPalceSql,
    selectPlaceImgOpe,
    selectPlaceImageByIdOpe,
    searchPlaceByNameSql,
    deletPlaceSql,
    deletePlaceImgSql,
    deletePlaceImageOpe,
    updatePalceSql,
    selectPlacesFilteredSql
};

export { placeOpe };
