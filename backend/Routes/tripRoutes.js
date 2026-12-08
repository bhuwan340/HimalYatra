import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { tripController } from '../controller/tripCon.js';

const router = express.Router();

router.use(authMiddleware.verifyToken);

const {
    createTrip,
    updateTrip,
    deleteTrip,
    getMyTrips,
    getTripById,
    addHotelsToTrip,
    removeHotelFromTrip,
    addPlacesToTrip,
    removePlaceFromTrip,
    addBusStopsToTrip,
    removeBusStopFromTrip
} = tripController;

router.post('/create', createTrip);

router.get('/', getMyTrips);

router.get('/:trip_id', getTripById);

router.put('/:trip_id', updateTrip);

router.delete('/:trip_id', deleteTrip);


router.post('/:trip_id/hotels', addHotelsToTrip);

router.delete('/:trip_id/hotels/:hotel_id', removeHotelFromTrip);

router.post('/:trip_id/places', addPlacesToTrip);

router.delete('/:trip_id/places/:place_id', removePlaceFromTrip);

router.post('/:trip_id/busstops', addBusStopsToTrip);

router.delete('/:trip_id/busstops/:bus_stop_id', removeBusStopFromTrip);

export default router;
