import { hotelOpe } from '../repository/hotelRepository.js';
import db from '../config/mysql.js';
import { cloudinaryOpe } from '../services/cloud.js';
import { errorResponse, successResponse } from '../services/response.js';

const addImagesToHotels = async (hotels) => Promise.all(
    hotels.map(async (hotel) => ({
        ...hotel,
        images: await hotelOpe.selectHotelImgOpe(hotel.hotel_id)
    }))
);


const addHotels = async (req, res) => {
    console.log(req.body);

    let imageData = [];
    const connection = await db.promise().getConnection(); 

    try {
        await connection.beginTransaction();

        const rows = await hotelOpe.insertHotelOpe(req, connection);
        const hotel_id = rows.insertId;

        imageData = await cloudinaryOpe.insertCloudImg(hotel_id, req.files, "hotel-image");

        await hotelOpe.insertHotelImgOpe(imageData, connection);

        await connection.commit();

        return successResponse(res, 201, "Hotel added successfully", {
            hotel_id,
            images: imageData
        });

    } catch (err) {
        console.log(err);
        try {
            if (imageData.length > 0) {
                await cloudinaryOpe.deleteCloudImg(imageData);
            }
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }

        return errorResponse(res, 500, "Failed to add hotel", "HOTEL_CREATE_FAILED");
    } finally {
        connection.release(); 
    }
};

const deleteHotel = async (req, res) => {
    const hotel_id = req.params.hotel_id;
    console.log("Connect to frontend", hotel_id);

    let ids = [];
    const connection = await db.promise().getConnection(); 

    try {
        await connection.beginTransaction();

        const images = await hotelOpe.selectHotelImgOpe(hotel_id, connection);
        ids = images.map((image) => image.public_id);
        console.log("Image Ids:", ids);

     
        const result = await hotelOpe.deleteHotelOpe(hotel_id, connection);
        console.log("Delete Result:", result);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Hotel not found", "HOTEL_NOT_FOUND");
        }

        
        await cloudinaryOpe.deleteImgById(ids);
        console.log("Cloudinary images deleted");

        await connection.commit();

        return successResponse(res, 200, "Hotel deleted successfully", { hotel_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }

        return errorResponse(res, 500, "Failed to delete hotel", "HOTEL_DELETE_FAILED");
    } finally {
        connection.release(); 
    }
};

const updateHotel = async (req, res) => {
    const hotel_id = req.params.hotel_id;
    const connection = await db.promise().getConnection(); 

    try {
        await connection.beginTransaction();

        const result = await hotelOpe.updateHotelOpe(req, connection);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Hotel not found", "HOTEL_NOT_FOUND");
        }

        await connection.commit();

        return successResponse(res, 200, "Hotel Updated successfully", { hotel_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }

        return errorResponse(res, 500, "Failed to Update hotel", "UPDATE_HOTEL_FAILED");
    } finally {
        connection.release();
    }
};

const addHotelImg = async (req, res) => {
    const hotel_id = req.params.hotel_id;

    let imageData = [];
    let connection;

    try {
        if (!req.files?.length) {
            return errorResponse(res, 400, "At least one image is required", "HOTEL_IMAGES_REQUIRED");
        }

        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        const hotels = await hotelOpe.selectHotelByIdOpe(hotel_id, connection);
        if (hotels.length === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Hotel not found", "HOTEL_NOT_FOUND");
        }

        imageData = await cloudinaryOpe.insertCloudImg(hotel_id, req.files, "hotel-image");
        await hotelOpe.insertHotelImgOpe(imageData, connection);
        const images = await hotelOpe.selectHotelImgOpe(hotel_id, connection);

        await connection.commit();
        return successResponse(res, 201, "Hotel images uploaded successfully", {
            hotel_id,
            images
        });

    } catch (err) {
        console.error(err);
        try {
            if (imageData.length > 0) {
                await cloudinaryOpe.deleteCloudImg(imageData);
            }
            await connection?.rollback();
        } catch (rollbackError) {
            console.error("Rollback Error:", rollbackError);
        }

        return errorResponse(res, 500, "Failed to upload hotel images", "UPLOAD_HOTEL_IMAGES_FAILED");
    } finally {
        connection?.release();
    }
};

const deleteHotelImg = async (req, res) => {
    const { hotel_id, image_id } = req.params;
    let connection;

    try {
        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        const [image] = await hotelOpe.selectHotelImageByIdOpe(image_id, hotel_id, connection);
        if (!image) {
            await connection.rollback();
            return errorResponse(res, 404, "Hotel image not found", "HOTEL_IMAGE_NOT_FOUND");
        }

        await cloudinaryOpe.deleteImgById([image.public_id]);
        await hotelOpe.deleteHotelImgOpe(image_id, hotel_id, connection);
        await connection.commit();

        return successResponse(res, 200, "Hotel image deleted successfully", { hotel_id, image_id });
    } catch (err) {
        console.error(err);
        try {
            await connection?.rollback();
        } catch (rollbackError) {
            console.error("Rollback Error:", rollbackError);
        }
        return errorResponse(res, 500, "Failed to delete hotel image", "HOTEL_IMAGE_DELETE_FAILED");
    } finally {
        connection?.release();
    }
};

const selectHotelById = async (req, res) => {
    const hotel_id = req.params.hotel_id;
    try {
        const rows = await hotelOpe.selectHotelByIdOpe(hotel_id);
        if (rows.length === 0) {
            return errorResponse(res, 404, "Hotel not found", "HOTEL_NOT_FOUND");
        }
        const [hotel] = await addImagesToHotels(rows);
        return successResponse(res, 200, "Hotel fetched successfully", { hotel });
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch hotel", "FETCH_HOTEL_FAILED");
    }
};

const selectHotelByCity = async (req, res) => {
    const city = req.params.city;
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;
    try {
        const rows = await hotelOpe.selectHotelByCityOpe(city, limit, offset);
        return successResponse(res, 200, "Hotels fetched successfully", { hotels: await addImagesToHotels(rows) });
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch hotels by city", "FETCH_HOTELS_BY_CITY_FAILED");
    }
};

const selectHotelByCategory = async (req, res) => {
    const category = req.params.category;
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;
    try {
        const rows = await hotelOpe.selectHotelByCategoryOpe(category, limit, offset);
        return successResponse(res, 200, "Hotels fetched successfully", { hotels: await addImagesToHotels(rows) });
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch hotels by category", "FETCH_HOTELS_BY_CATEGORY_FAILED");
    }
};

const selectHotelByPriceCategory = async (req, res) => {
    const price_category = req.params.price_category;
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;
    try {
        const rows = await hotelOpe.selectHotelByPriceCategoryOpe(price_category, limit, offset);
        return successResponse(res, 200, "Hotels fetched successfully", { hotels: await addImagesToHotels(rows) });
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch hotels by price category", "FETCH_HOTELS_BY_PRICE_CATEGORY_FAILED");
    }
};

const selectHotelByRating = async (req, res) => {
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;
    try {
        const rows = await hotelOpe.selectHotelByRatingOpe(limit, offset);
        const [[{ total }]] = await db.promise().query('SELECT COUNT(*) AS total FROM hotels');
        return successResponse(res, 200, "Hotels fetched successfully", { hotels: await addImagesToHotels(rows), total });
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch hotels by rating", "FETCH_HOTELS_BY_RATING_FAILED");
    }
};

/**
 * Combined filters + sorting + pagination metadata (missing-API resolution).
 * Query params: city, hotel_category, price_category, min_rating, name,
 * sort, order, limit, offset. Returns { hotels, total }.
 */
const selectHotels = async (req, res) => {
    try {
        const { rows, total } = await hotelOpe.selectHotelsFilteredOpe(req.query);
        return successResponse(res, 200, "Hotels fetched successfully", { hotels: await addImagesToHotels(rows), total });
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch hotels", "FETCH_HOTELS_FAILED");
    }
};

const selectAllHotel = async (req, res) => {
    try {
        const rows = await hotelOpe.selectAllHotelOpe();
        return successResponse(res, 200, "Hotels fetched successfully", { hotels: await addImagesToHotels(rows) });
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch hotels", "FETCH_HOTELS_FAILED");
    }
};

const searchHotelByName = async (req, res) => {
    const name = req.query.name;
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;
    try {
        const rows = await hotelOpe.searchHotelByNameOpe(name, limit, offset);
        return successResponse(res, 200, "Hotels fetched successfully", { hotels: await addImagesToHotels(rows) });
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch hotels by name", "FETCH_HOTELS_BY_NAME_FAILED");
    }
};

const hotelController = {
    addHotels,
    deleteHotel,
    updateHotel,
    addHotelImg,
    deleteHotelImg,
    searchHotelByName,
    selectHotelById,
    selectHotelByCity,
    selectHotelByCategory,
    selectHotelByPriceCategory,
    selectHotelByRating,
    selectAllHotel,
    selectHotels
};

export { hotelController };
