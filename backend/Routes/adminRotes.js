import express from 'express';
import { upload } from '../config/multer.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

import { hotelController } from '../controller/hotelCon.js';
import { placeController } from '../controller/placeCon.js';
import { busStopController } from '../controller/busStopCon.js';
import { adminController } from '../controller/adminCon.js';
import { settingsController } from '../controller/settingsCon.js';

const { addHotels, deleteHotel, updateHotel, addHotelImg, deleteHotelImg, selectAllHotel, selectHotelById } = hotelController;
const { addPalces, deletePalce, updatePalce, addPlaceImg, deletePlaceImg, selectAllPlace, selectPlaceById } = placeController;
const { addBusStop, deleteBusStop, updateBusStop, selectAllBusStop, selectBusStopById } = busStopController;
const {
    getDashboard,
    getAdminTrips, getAdminTripById, deleteAdminTrip,
    getAdminUsers, createAdminUser, updateAdminUser, deleteAdminUser,
    getAdminReviews, deleteAdminHotelReview, deleteAdminPlaceReview,
} = adminController;
const { getSettings, updateSetting, deleteSetting } = settingsController;

// Every route below requires a valid JWT with roles:'admin'
router.use(authMiddleware.verifyToken);
router.use(authMiddleware.isAdmin);

/* ── Dashboard (missing-API resolution) ─────────────────────────────────── */
router.get('/dashboard', getDashboard);

/* ── Hotels ─────────────────────────────────────────────────────────────── */
router.post("/addHotels", upload.array("images", 5), addHotels);
router.post('/hotels/:hotel_id/images', upload.array('images', 5), addHotelImg);
router.delete('/hotels/:hotel_id/images/:image_id', deleteHotelImg);
router.delete("/delHotel/:hotel_id", deleteHotel);
router.put('/updateHotel/:hotel_id', updateHotel);
router.get('/hotels', selectAllHotel);
router.get('/hotels/:hotel_id', selectHotelById);

/* ── Places ─────────────────────────────────────────────────────────────── */
router.post("/addPlaces", upload.array("images", 5), addPalces);
router.post('/places/:place_id/images', upload.array('images', 5), addPlaceImg);
router.delete('/places/:place_id/images/:image_id', deletePlaceImg);
router.delete("/delPlace/:place_id", deletePalce);
router.put('/updatePlace/:place_id', updatePalce);
router.get('/places', selectAllPlace);
router.get('/places/:place_id', selectPlaceById);

/* ── Bus stops ──────────────────────────────────────────────────────────── */
router.post("/addBus_Stop", addBusStop);
router.delete("/delBus_stop/:bus_stop_id", deleteBusStop);
router.put('/updateBus_stop/:bus_stop_id', updateBusStop);
router.get('/bus-stops', selectAllBusStop);
router.get('/bus-stops/:bus_stop_id', selectBusStopById);

/* ── Trips (admin can view/delete any user's trip) ─────────────────────── */
router.get('/trips', getAdminTrips);
router.get('/trips/:trip_id', getAdminTripById);
router.delete('/trips/:trip_id', deleteAdminTrip);

/* ── Users (full admin CRUD) ───────────────────────────────────────────── */
router.get('/users', getAdminUsers);
router.post('/users', createAdminUser);
router.put('/users/:user_id', updateAdminUser);
router.delete('/users/:user_id', deleteAdminUser);

/* ── Reviews (list + moderation delete) ────────────────────────────────── */
router.get('/reviews', getAdminReviews);
router.delete('/reviews/hotel/:review_id', deleteAdminHotelReview);
router.delete('/reviews/place/:review_id', deleteAdminPlaceReview);

/* ── Settings (key/value store) ────────────────────────────────────────── */
router.get('/settings', getSettings);
router.put('/settings/:setting_key', updateSetting);
router.delete('/settings/:setting_key', deleteSetting);

export default router;
