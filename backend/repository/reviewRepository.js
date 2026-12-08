import  db  from '../config/mysql.js';
import { reviewSql } from '../sql/reviewSql.js';

const reviewOpe = {

    // ─── Hotel Reviews ─────────────────────────────────────────────────────────

    async insertHotelReviewSql(user_id, hotel_id, rating, comment, connection) {
        const conn = connection || db.promise();
        const [result] = await conn.query(reviewSql.insertHotelReview, [user_id, hotel_id, rating, comment]);
        return result;
    },

    async updateHotelReviewSql(review_id, user_id, rating, comment, connection) {
        const conn = connection || db.promise();
        const [result] = await conn.query(reviewSql.updateHotelReview, [rating, comment, review_id, user_id]);
        return result;
    },

    async deleteHotelReviewSql(review_id, user_id, connection) {
        const conn = connection || db.promise();
        const [result] = await conn.query(reviewSql.deleteHotelReview, [review_id, user_id]);
        return result;
    },

    async selectHotelReviewsSql(hotel_id, user_id, connection) {
        const conn = connection || db.promise();
        const [rows] = await conn.query(reviewSql.selectHotelReviews, [hotel_id, user_id]);
        return rows;
    },

    async selectHotelReviewByIdSql(review_id, connection) {
        const conn = connection || db.promise();
        const [rows] = await conn.query(reviewSql.selectHotelReviewById, [review_id]);
        return rows;
    },

    async selectUserHotelReviewSql(hotel_id, user_id, connection) {
        const conn = connection || db.promise();
        const [rows] = await conn.query(reviewSql.selectUserHotelReview, [hotel_id, user_id]);
        return rows;
    },

    // ─── Place Reviews ──────────────────────────────────────────────────────────

    async insertPlaceReviewSql(user_id, place_id, rating, comment, connection) {
        const conn = connection || db.promise();
        const [result] = await conn.query(reviewSql.insertPlaceReview, [user_id, place_id, rating, comment]);
        return result;
    },

    async updatePlaceReviewSql(review_id, user_id, rating, comment, connection) {
        const conn = connection || db.promise();
        const [result] = await conn.query(reviewSql.updatePlaceReview, [rating, comment, review_id, user_id]);
        return result;
    },

    async deletePlaceReviewSql(review_id, user_id, connection) {
        const conn = connection || db.promise();
        const [result] = await conn.query(reviewSql.deletePlaceReview, [review_id, user_id]);
        return result;
    },

    async selectPlaceReviewsSql(place_id, user_id, connection) {
        const conn = connection || db.promise();
        const [rows] = await conn.query(reviewSql.selectPlaceReviews, [place_id, user_id]);
        return rows;
    },

    async selectPlaceReviewByIdSql(review_id, connection) {
        const conn = connection || db.promise();
        const [rows] = await conn.query(reviewSql.selectPlaceReviewById, [review_id]);
        return rows;
    },

    async selectUserPlaceReviewSql(place_id, user_id, connection) {
        const conn = connection || db.promise();
        const [rows] = await conn.query(reviewSql.selectUserPlaceReview, [place_id, user_id]);
        return rows;
    },

    async selectReviewsByUserSql(user_id, limit, offset, connection) {
        const conn = connection || db.promise();
        const [rows] = await conn.query(reviewSql.selectReviewsByUser, [user_id, user_id, limit, offset]);
        return rows;
    },

    async countReviewsByUserSql(user_id) {
        const [[{ total }]] = await db.promise().query(reviewSql.countReviewsByUser, [user_id, user_id]);
        return total;
    }
};

export { reviewOpe };
