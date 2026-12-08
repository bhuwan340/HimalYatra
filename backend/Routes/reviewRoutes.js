import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { reviewController } from '../controller/reviewCon.js';

const router = express.Router();

// ─── Public reads (missing-API resolution) ────────────────────────────────
// Reading reviews no longer requires a JWT. If a valid token IS attached,
// the axios-style `Authorization` header is still parsed by verifyToken
// (mounted below) so the user's own review is sorted first.
router.get('/hotel/:hotel_id', authMiddleware.verifyTokenOptional, reviewController.getHotelReviews);
router.get('/place/:place_id', authMiddleware.verifyTokenOptional, reviewController.getPlaceReviews);

// ─── Protected routes (write / own-edit / own-delete / my reviews) ───────
const protectedRouter = express.Router();
protectedRouter.use(authMiddleware.verifyToken);

protectedRouter.get('/me', reviewController.getMyReviews);

// Hotel reviews
protectedRouter.post  ('/hotel/:hotel_id',   reviewController.addHotelReview);    // Write
protectedRouter.put   ('/hotel/:review_id',  reviewController.updateHotelReview); // Edit own
protectedRouter.delete('/hotel/:review_id',  reviewController.deleteHotelReview); // Delete own

// Place reviews
protectedRouter.post  ('/place/:place_id',   reviewController.addPlaceReview);    // Write
protectedRouter.put   ('/place/:review_id',  reviewController.updatePlaceReview); // Edit own
protectedRouter.delete('/place/:review_id',  reviewController.deletePlaceReview); // Delete own

router.use(protectedRouter);

export default router;
