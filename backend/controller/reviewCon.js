import db from '../config/mysql.js';
import { reviewOpe } from '../repository/reviewRepository.js';
import { errorResponse, successResponse } from '../services/response.js';

const reviewController = {

    async getMyReviews(req, res) {
        const limit = Number(req.query.limit) || 20;
        const offset = Number(req.query.offset) || 0;
        try {
            const [reviews, total] = await Promise.all([
                reviewOpe.selectReviewsByUserSql(req.user.userId, limit, offset),
                reviewOpe.countReviewsByUserSql(req.user.userId),
            ]);
            return successResponse(res, 200, "My reviews fetched successfully", {
                total,
                reviews
            });
        } catch (err) {
            console.error("getMyReviews error:", err);
            return errorResponse(res, 500, "Failed to fetch my reviews", "FETCH_MY_REVIEWS_FAILED");
        }
    },

    // ═══════════════════════════════════════════════════════════════════════════
    //  HOTEL REVIEWS
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * POST /reviews/hotel/:hotel_id
     * Body: { rating, comment }
     * One review per user per hotel — returns 409 if already reviewed.
     */
    async addHotelReview(req, res) {
        const connection = await db.promise().getConnection();
        try {
            // const user_id  = req.user.userId;
            const user_id = req.user.userId;
            const hotel_id = parseInt(req.params.hotel_id);
            const { rating, comment } = req.body;

            if (!rating) {
                return errorResponse(res, 400, "rating is required");
            }
            if (rating < 1 || rating > 5) {
                return errorResponse(res, 400, "rating must be between 1 and 5");
            }

            // Prevent duplicate reviews
            const existing = await reviewOpe.selectUserHotelReviewSql(hotel_id, user_id, connection);
            if (existing.length > 0) {
                return errorResponse(res, 409, "You have already reviewed this hotel. Use edit to update it.");
            }

            const result = await reviewOpe.insertHotelReviewSql(user_id, hotel_id, rating, comment || null, connection);

            return successResponse(res, 201, "Hotel review added successfully", {
                review_id: result.insertId,
                user_id,
                hotel_id,
                rating,
                comment: comment || null
            });
        } catch (err) {
            console.error("addHotelReview error:", err);
            return errorResponse(res, 500, "Failed to add hotel review");
        } finally {
            connection.release();
        }
    },

    /**
     * PUT /reviews/hotel/:review_id
     * Body: { rating, comment }
     * Only the review owner can edit.
     */
    async updateHotelReview(req, res) {
        const connection = await db.promise().getConnection();
        try {
            // const user_id   = req.user.userId;
            const user_id = req.user.userId;
            const review_id = parseInt(req.params.review_id);
            const { rating, comment } = req.body;

            if (!rating) {
                return errorResponse(res, 400, "rating is required");
            }
            if (rating < 1 || rating > 5) {
                return errorResponse(res, 400, "rating must be between 1 and 5");
            }

            // Verify review exists and belongs to this user
            const [existing] = await reviewOpe.selectHotelReviewByIdSql(review_id, connection);
            if (!existing) {
                return errorResponse(res, 404, "Review not found");
            }
            if (existing.user_id !== user_id) {
                return errorResponse(res, 403, "You can only edit your own reviews");
            }

            const result = await reviewOpe.updateHotelReviewSql(review_id, user_id, rating, comment || null, connection);
            if (result.affectedRows === 0) {
                return errorResponse(res, 404, "Review not found or nothing changed");
            }

            return successResponse(res, 200, "Hotel review updated successfully", {
                review_id,
                rating,
                comment: comment || null
            });
        } catch (err) {
            console.error("updateHotelReview error:", err);
            return errorResponse(res, 500, "Failed to update hotel review");
        } finally {
            connection.release();
        }
    },

    /**
     * DELETE /reviews/hotel/:review_id
     * Only the review owner can delete.
     */
    async deleteHotelReview(req, res) {
        const connection = await db.promise().getConnection();
        try {
            // const user_id   = req.user.userId;
            const user_id = req.user.userId;
            const review_id = parseInt(req.params.review_id);

            // Verify ownership before deleting
            const [existing] = await reviewOpe.selectHotelReviewByIdSql(review_id, connection);
            if (!existing) {
                return errorResponse(res, 404, "Review not found");
            }
            if (existing.user_id !== user_id) {
                return errorResponse(res, 403, "You can only delete your own reviews");
            }

            const result = await reviewOpe.deleteHotelReviewSql(review_id, user_id, connection);
            if (result.affectedRows === 0) {
                return errorResponse(res, 404, "Review not found");
            }

            return successResponse(res, 200, "Hotel review deleted successfully", null);
        } catch (err) {
            console.error("deleteHotelReview error:", err);
            return errorResponse(res, 500, "Failed to delete hotel review");
        } finally {
            connection.release();
        }
    },

    /**
     * GET /reviews/hotel/:hotel_id
     * Returns all reviews for a hotel.
     * Logged-in user's own review is always first in the list (if they have one).
     */
    async getHotelReviews(req, res) {
        let connection;
        try {
            connection = await db.promise().getConnection();
            // Public read: optional auth — own review is pushed first when logged in
            const user_id = req.user?.userId ?? 0;
            const hotel_id = parseInt(req.params.hotel_id);

            const reviews = await reviewOpe.selectHotelReviewsSql(hotel_id, user_id, connection);

            return successResponse(res, 200, "Hotel reviews fetched successfully", {
                hotel_id,
                total: reviews.length,
                reviews   // user's own review is index 0 if it exists
            });
        } catch (err) {
            console.error("getHotelReviews error:", err);
            return errorResponse(res, 500, "Failed to fetch hotel reviews");
        } finally {
            connection?.release();
        }
    },

    // ═══════════════════════════════════════════════════════════════════════════
    //  PLACE REVIEWS
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * POST /reviews/place/:place_id
     * Body: { rating, comment }
     * One review per user per place — returns 409 if already reviewed.
     */
    async addPlaceReview(req, res) {
        const connection = await db.promise().getConnection();
        try {
            // const user_id  = req.user.userId;
            const user_id = req.user.userId;
            const place_id = parseInt(req.params.place_id);
            const { rating, comment } = req.body;

            if (!rating) {
                return errorResponse(res, 400, "rating is required");
            }
            if (rating < 1 || rating > 5) {
                return errorResponse(res, 400, "rating must be between 1 and 5");
            }

            // Prevent duplicate reviews
            const existing = await reviewOpe.selectUserPlaceReviewSql(place_id, user_id, connection);
            if (existing.length > 0) {
                return errorResponse(res, 409, "You have already reviewed this place. Use edit to update it.");
            }

            const result = await reviewOpe.insertPlaceReviewSql(user_id, place_id, rating, comment || null, connection);

            return successResponse(res, 201, "Place review added successfully", {
                review_id: result.insertId,
                user_id,
                place_id,
                rating,
                comment: comment || null
            });
        } catch (err) {
            console.error("addPlaceReview error:", err);
            return errorResponse(res, 500, "Failed to add place review");
        } finally {
            connection.release();
        }
    },

    /**
     * PUT /reviews/place/:review_id
     * Body: { rating, comment }
     * Only the review owner can edit.
     */
    async updatePlaceReview(req, res) {
        const connection = await db.promise().getConnection();
        try {
            // const user_id   = req.user.userId;
            const user_id = req.user.userId;
            const review_id = parseInt(req.params.review_id);
            const { rating, comment } = req.body;

            if (!rating) {
                return errorResponse(res, 400, "rating is required");
            }
            if (rating < 1 || rating > 5) {
                return errorResponse(res, 400, "rating must be between 1 and 5");
            }

            // Verify review exists and belongs to this user
            const [existing] = await reviewOpe.selectPlaceReviewByIdSql(review_id, connection);
            if (!existing) {
                return errorResponse(res, 404, "Review not found");
            }
            if (existing.user_id !== user_id) {
                return errorResponse(res, 403, "You can only edit your own reviews");
            }

            const result = await reviewOpe.updatePlaceReviewSql(review_id, user_id, rating, comment || null, connection);
            if (result.affectedRows === 0) {
                return errorResponse(res, 404, "Review not found or nothing changed");
            }

            return successResponse(res, 200, "Place review updated successfully", {
                review_id,
                rating,
                comment: comment || null
            });
        } catch (err) {
            console.error("updatePlaceReview error:", err);
            return errorResponse(res, 500, "Failed to update place review");
        } finally {
            connection.release();
        }
    },

    /**
     * DELETE /reviews/place/:review_id
     * Only the review owner can delete.
     */
    async deletePlaceReview(req, res) {
        const connection = await db.promise().getConnection();
        try {
            // const user_id   = req.user.userId;
            const review_id = parseInt(req.params.review_id);
            const user_id = req.user.userId;
            // Verify ownership before deleting
            const [existing] = await reviewOpe.selectPlaceReviewByIdSql(review_id, connection);
            if (!existing) {
                return errorResponse(res, 404, "Review not found");
            }
            if (existing.user_id !== user_id) {
                return errorResponse(res, 403, "You can only delete your own reviews");
            }

            const result = await reviewOpe.deletePlaceReviewSql(review_id, user_id, connection);
            if (result.affectedRows === 0) {
                return errorResponse(res, 404, "Review not found");
            }

            return successResponse(res, 200, "Place review deleted successfully", null);
        } catch (err) {
            console.error("deletePlaceReview error:", err);
            return errorResponse(res, 500, "Failed to delete place review");
        } finally {
            connection.release();
        }
    },

    /**
     * GET /reviews/place/:place_id
     * Returns all reviews for a place.
     * Logged-in user's own review is always first in the list (if they have one).
     */
    async getPlaceReviews(req, res) {
        let connection;
        try {
            connection = await db.promise().getConnection();
            // Public read: optional auth — own review is pushed first when logged in
            const place_id = parseInt(req.params.place_id);
            const user_id = req.user?.userId ?? 0;
            const reviews = await reviewOpe.selectPlaceReviewsSql(place_id, user_id, connection);

            return successResponse(res, 200, "Place reviews fetched successfully", {
                place_id,
                total: reviews.length,
                reviews   // user's own review is index 0 if it exists
            });
        } catch (err) {
            console.error("getPlaceReviews error:", err);
            return errorResponse(res, 500, "Failed to fetch place reviews");
        } finally {
            connection?.release();
        }
    }
};

export { reviewController };
