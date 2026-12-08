import db from '../config/mysql.js';
import { hotelSql } from '../sql/hotelSql.js';
import { buildHotelFilters } from '../sql/filterSql.js';



const insertHotelOpe = async (req, connection) => {
    const {
        name, city, address, contact, latitude, longitude,
        description, website, hotel_category, price_category,
        min_price, max_price, rating
    } = req.body;

    const conn = connection || db.promise();
    const [rows] = await conn.query(hotelSql.insertHotel, [
        name, city, address, contact, latitude, longitude,
        description, website, hotel_category, price_category,
        min_price, max_price, rating
    ]);
    console.log(rows);
    return rows;
};

const insertHotelImgOpe = async (imageData, connection) => {
    if (imageData.length > 0) {
        const conn = connection || db.promise();
        const [rows] = await conn.query(hotelSql.insertHotelImg, [imageData]);
        return rows;
    }
    return 0;
};

const selectHotelImgOpe = async (hotel_id, connection) => {
    const conn = connection || db.promise();
    const [images] = await conn.query(hotelSql.selectImgByHotelId, [hotel_id]);
    return images;
};

const selectHotelImageByIdOpe = async (image_id, hotel_id, connection) => {
    const conn = connection || db.promise();
    const [images] = await conn.query(hotelSql.selectHotelImgById, [image_id, hotel_id]);
    return images;
};

const deleteHotelImgOpe = async (image_id, hotel_id, connection) => {
    const conn = connection || db.promise();
    const [result] = await conn.query(hotelSql.deleteHotelImg, [image_id, hotel_id]);
    return result;
};

const deleteHotelOpe = async (hotel_id, connection) => {
    const conn = connection || db.promise();
    const [result] = await conn.query(hotelSql.deleteHotel, [hotel_id]);
    return result;
};

const updateHotelOpe = async (req, connection) => {
    const hotel_id = req.params.hotel_id;
    const {
        name, city, address, contact, latitude, longitude,
        description, website, hotel_category, price_category,
        min_price, max_price, rating
    } = req.body;

    const conn = connection || db.promise();
    const [result] = await conn.query(hotelSql.updateHotel, [
        name, city, address, contact, latitude, longitude,
        description, website, hotel_category, price_category,
        min_price, max_price, rating, hotel_id
    ]);
    return result;
};

const selectHotelByCityOpe = async (city, limit, offset) => {
    const [rows] = await db.promise().query(hotelSql.selectHotelByCity, [city, limit, offset]);
    return rows;
};

const selectHotelByCategoryOpe = async (category, limit, offset) => {
    const [rows] = await db.promise().query(hotelSql.selectHotelByCategory, [category, limit, offset]);
    return rows;
};

const selectHotelByPriceCategoryOpe = async (price_category, limit, offset) => {
    const [rows] = await db.promise().query(hotelSql.selectHotelByPriceCategory, [price_category, limit, offset]);
    return rows;
};

const selectHotelByRatingOpe = async (limit, offset) => {
    const [rows] = await db.promise().query(hotelSql.selectHotelByRating, [limit, offset]);
    return rows;
};

const selectHotelByIdOpe = async (hotel_id, connection) => {
    const conn = connection || db.promise();
    const [rows] = await conn.query(hotelSql.selectHotelById, [hotel_id]);
    return rows;
};

const selectAllHotelOpe = async () => {
    const [rows] = await db.promise().query(hotelSql.selectAllHotel);
    console.log(rows);
    return rows;
};

const searchHotelByNameOpe = async (name, limit, offset) => {
    const searchPattern = `%${name}%`;
    const [rows] = await db.promise().query(hotelSql.searchHotelByName, [searchPattern, limit, offset]);
    console.log(rows, searchPattern, limit, offset);
    return rows;
};

/**
 * Combined filters + sorting + pagination metadata (missing-API resolution).
 * Query params: city, hotel_category, price_category, min_rating, name, sort,
 * order, limit, offset. Returns { rows, total }.
 */
const selectHotelsFilteredOpe = async (reqQuery) => {
    const f = buildHotelFilters(reqQuery || {});
    const [rows] = await db.promise().query(f.listSql, f.fullParams);
    const [[{ total }]] = await db.promise().query(f.countSql, f.params);
    return { rows, total };
};

const hotelOpe = {
    insertHotelOpe,
    insertHotelImgOpe,
    selectHotelImgOpe,
    selectHotelImageByIdOpe,
    deleteHotelImgOpe,
    deleteHotelOpe,
    updateHotelOpe,
    selectHotelByCityOpe,
    selectHotelByCategoryOpe,
    selectHotelByPriceCategoryOpe,
    selectHotelByRatingOpe,
    selectHotelByIdOpe,
    selectAllHotelOpe,
    searchHotelByNameOpe,
    selectHotelsFilteredOpe
};

export { hotelOpe };
