// ─── Hotel Reviews ────────────────────────────────────────────────────────────

const insertHotelReview = `
    INSERT INTO hotel_reviews (user_id, hotel_id, rating, comment)
    VALUES (?, ?, ?, ?)
`;

const updateHotelReview = `
    UPDATE hotel_reviews
    SET rating = ?, comment = ?
    WHERE review_id = ? AND user_id = ?
`;

const deleteHotelReview = `
    DELETE FROM hotel_reviews
    WHERE review_id = ? AND user_id = ?
`;

// Logged-in user's own review always appears first, then newest first
const selectHotelReviews = `
    SELECT review_id, user_id, hotel_id, rating, comment, created_at, updated_at
    FROM hotel_reviews
    WHERE hotel_id = ?
    ORDER BY (user_id = ?) DESC, created_at DESC
`;

const selectHotelReviewById = `
    SELECT * FROM hotel_reviews WHERE review_id = ?
`;

// Check if user already reviewed this hotel (one review per user per hotel)
const selectUserHotelReview = `
    SELECT * FROM hotel_reviews WHERE hotel_id = ? AND user_id = ?
`;

// ─── Place Reviews ────────────────────────────────────────────────────────────

const insertPlaceReview = `
    INSERT INTO place_reviews (user_id, place_id, rating, comment)
    VALUES (?, ?, ?, ?)
`;

const updatePlaceReview = `
    UPDATE place_reviews
    SET rating = ?, comment = ?
    WHERE review_id = ? AND user_id = ?
`;

const deletePlaceReview = `
    DELETE FROM place_reviews
    WHERE review_id = ? AND user_id = ?
`;

// Logged-in user's own review always appears first, then newest first
const selectPlaceReviews = `
    SELECT review_id, user_id, place_id, rating, comment, created_at, updated_at
    FROM place_reviews
    WHERE place_id = ?
    ORDER BY (user_id = ?) DESC, created_at DESC
`;

const selectPlaceReviewById = `
    SELECT * FROM place_reviews WHERE review_id = ?
`;

// Check if user already reviewed this place (one review per user per place)
const selectUserPlaceReview = `
    SELECT * FROM place_reviews WHERE place_id = ? AND user_id = ?
`;

const selectReviewsByUser = `
    SELECT hr.review_id, hr.user_id, 'hotel' AS review_type,
           hr.hotel_id AS resource_id, h.name AS resource_name,
           hr.rating, hr.comment, hr.created_at, hr.updated_at, TRUE AS can_edit
    FROM hotel_reviews hr
    JOIN hotels h ON h.hotel_id = hr.hotel_id
    WHERE hr.user_id = ?
    UNION ALL
    SELECT pr.review_id, pr.user_id, 'place' AS review_type,
           pr.place_id AS resource_id, p.name AS resource_name,
           pr.rating, pr.comment, pr.created_at, pr.updated_at, TRUE AS can_edit
    FROM place_reviews pr
    JOIN place p ON p.place_id = pr.place_id
    WHERE pr.user_id = ?
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
`;

// Real total for /reviews/me (pagination metadata)
const countReviewsByUser = `
    SELECT COUNT(*) AS total FROM (
        SELECT hr.review_id FROM hotel_reviews hr WHERE hr.user_id = ?
        UNION ALL
        SELECT pr.review_id FROM place_reviews pr WHERE pr.user_id = ?
    ) x
`;

const reviewSql = {
    insertHotelReview, updateHotelReview, deleteHotelReview,
    selectHotelReviews, selectHotelReviewById, selectUserHotelReview,
    insertPlaceReview, updatePlaceReview, deletePlaceReview,
    selectPlaceReviews, selectPlaceReviewById, selectUserPlaceReview,
    selectReviewsByUser, countReviewsByUser
};

export { reviewSql };
