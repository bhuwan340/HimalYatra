import { placeOpe } from '../repository/placeRepository.js';
import db from '../config/mysql.js';
import { cloudinaryOpe } from '../services/cloud.js';
import { errorResponse, successResponse } from '../services/response.js';

const addImagesToPlaces = async (places) => Promise.all(
    places.map(async (place) => ({
        ...place,
        images: await placeOpe.selectPlaceImgOpe(place.place_id)
    }))
);


const addPalces = async (req, res) => {
    console.log("connect to frontend");

    let imageData = [];
    const connection = await db.promise().getConnection(); 

    try {
        await connection.beginTransaction();

        const rows = await placeOpe.insertPlaceSql(req, connection);
        const place_id = rows.insertId;

        imageData = await cloudinaryOpe.insertCloudImg(place_id, req.files, "place_images");

        await placeOpe.insertPlaceImgSql(imageData, connection);

        await connection.commit();
        console.log("executing the query");

        return successResponse(res, 201, "Place added successfully", {
            place_id,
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

        return errorResponse(res, 500, "Failed to add place", "PLACE_CREATE_FAILED");
    } finally {
        connection.release(); 
    }
};

const deletePalce = async (req, res) => {
    const place_id = req.params.place_id;
    let ids = [];
    const connection = await db.promise().getConnection(); 

    try {
        console.log("Connect to frontend", place_id);
        await connection.beginTransaction();

        ids = await placeOpe.selectPalceSql(place_id, connection);

        const result = await placeOpe.deletPlaceSql(place_id, connection);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Place not found", "PLACE_NOT_FOUND");
        }

        await placeOpe.deletePlaceImgSql(place_id, connection);

        await cloudinaryOpe.deleteImgById(ids);

        await connection.commit();

        return successResponse(res, 200, "Place deleted successfully", { place_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }

        return errorResponse(res, 500, "Failed to delete place", "PLACE_DELETE_FAILED");
    } finally {
        connection.release(); 
    }
};

const updatePalce = async (req, res) => {
    const place_id = req.params.place_id;
    const connection = await db.promise().getConnection(); 

    try {
        await connection.beginTransaction();

        const result = await placeOpe.updatePalceSql(req, connection);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Place not found", "PLACE_NOT_FOUND");
        }

        await connection.commit();

        return successResponse(res, 200, "Place Updated successfully", { place_id });

    } catch (err) {
        console.log(err);
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.log("Rollback Error:", rollbackError);
        }

        return errorResponse(res, 500, "Failed to Update place", "UPDATE_PLACE_FAILED");
    } finally {
        connection.release(); 
    }
};

const addPlaceImg = async (req, res) => {
    const { place_id } = req.params;
    let imageData = [];
    let connection;

    try {
        if (!req.files?.length) {
            return errorResponse(res, 400, "At least one image is required", "PLACE_IMAGES_REQUIRED");
        }

        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        const places = await placeOpe.selectPalceSqlById(place_id, connection);
        if (places.length === 0) {
            await connection.rollback();
            return errorResponse(res, 404, "Place not found", "PLACE_NOT_FOUND");
        }

        imageData = await cloudinaryOpe.insertCloudImg(place_id, req.files, "place_images");
        await placeOpe.insertPlaceImgSql(imageData, connection);
        const images = await placeOpe.selectPlaceImgOpe(place_id, connection);
        await connection.commit();

        return successResponse(res, 201, "Place images uploaded successfully", {
            place_id,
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
        return errorResponse(res, 500, "Failed to upload place images", "UPLOAD_PLACE_IMAGES_FAILED");
    } finally {
        connection?.release();
    }
};

const deletePlaceImg = async (req, res) => {
    const { place_id, image_id } = req.params;
    let connection;

    try {
        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        const [image] = await placeOpe.selectPlaceImageByIdOpe(image_id, place_id, connection);
        if (!image) {
            await connection.rollback();
            return errorResponse(res, 404, "Place image not found", "PLACE_IMAGE_NOT_FOUND");
        }

        await cloudinaryOpe.deleteImgById([image.public_id]);
        await placeOpe.deletePlaceImageOpe(image_id, place_id, connection);
        await connection.commit();

        return successResponse(res, 200, "Place image deleted successfully", { place_id, image_id });
    } catch (err) {
        console.error(err);
        try {
            await connection?.rollback();
        } catch (rollbackError) {
            console.error("Rollback Error:", rollbackError);
        }
        return errorResponse(res, 500, "Failed to delete place image", "PLACE_IMAGE_DELETE_FAILED");
    } finally {
        connection?.release();
    }
};

const selectAllPlace = async (req, res) => {
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;
    try {
        const result = await placeOpe.selectAllPlaceSql(limit, offset);
        const [[{ total }]] = await db.promise().query('SELECT COUNT(*) AS total FROM place');
        return successResponse(res, 200, "Places fetched successfully", { places: await addImagesToPlaces(result), total });
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch places", "FETCH_PLACES_FAILED");
    }
};

/**
 * Combined filters + sorting + pagination metadata (missing-API resolution).
 * Query params: city, category, min_rating, name, sort, order, limit, offset.
 * Returns { places, total }.
 */
const selectPlaces = async (req, res) => {
    try {
        const { rows, total } = await placeOpe.selectPlacesFilteredSql(req.query);
        return successResponse(res, 200, "Places fetched successfully", { places: await addImagesToPlaces(rows), total });
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch places", "FETCH_PLACES_FAILED");
    }
};

const selectPlaceById = async (req, res) => {
    const place_id = req.params.place_id;
    try {
        const result = await placeOpe.selectPalceSqlById(place_id);
        if (result.length === 0) {
            return errorResponse(res, 404, "Place not found", "PLACE_NOT_FOUND");
        }
        const [place] = await addImagesToPlaces(result);
        return successResponse(res, 200, "Place fetched successfully", place);
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch place", "FETCH_PLACE_FAILED");
    }
};

const selectPlaceByCity = async (req, res) => {
    const city = req.params.city;
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;
    try {
        const result = await placeOpe.selectPlaceByCitySql(city, limit, offset);
        return successResponse(res, 200, "Places fetched successfully by city", await addImagesToPlaces(result));
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch places by city", "FETCH_PLACES_BY_CITY_FAILED");
    }
};

const selectPlaceByRating = async (req, res) => {
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;
    try {
        const result = await placeOpe.selectPlaceByRatingSql(limit, offset);
        return successResponse(res, 200, "Places fetched successfully by rating", await addImagesToPlaces(result));
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch places by rating", "FETCH_PLACES_BY_RATING_FAILED");
    }
};

const selectPlaceByCategory = async (req, res) => {
    const category = req.params.category;
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;
    try {
        const result = await placeOpe.selectPlaceByCategorySql(category, limit, offset);
        return successResponse(res, 200, "Places fetched successfully by category", await addImagesToPlaces(result));
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch places by category", "FETCH_PLACES_BY_CATEGORY_FAILED");
    }
};

const searchPlaceByName = async (req, res) => {
    const name = req.query.name;
    const offset = parseInt(req.query.offset) || 0;
    const limit = parseInt(req.query.limit) || 10;
    try {
        const result = await placeOpe.searchPlaceByNameSql(name, limit, offset);
        return successResponse(res, 200, "Places fetched successfully by name", await addImagesToPlaces(result));
    } catch (err) {
        console.log(err);
        return errorResponse(res, 500, "Failed to fetch places by name", "FETCH_PLACES_BY_NAME_FAILED");
    }
};

const placeController = {
    addPalces,
    deletePalce,
    selectAllPlace,
    selectPlaceById,
    selectPlaceByCity,
    selectPlaceByRating,
    selectPlaceByCategory,
    searchPlaceByName,
    updatePalce,
    addPlaceImg,
    deletePlaceImg,
    selectPlaces
};

export { placeController };
