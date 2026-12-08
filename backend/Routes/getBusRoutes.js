import express from 'express';
import{upload} from '../config/multer.js'
const router=express.Router();

import {busStopController} from '../controller/busStopCon.js';

const {selectBusStopById,selectBusStopByCity,selectBusStops}=busStopController;

router.get("/getBusStopById/:bus_stop_id",selectBusStopById);

router.get("/getBusStopByCity/:city",selectBusStopByCity);

// Combined filters + sorting + total (missing-API resolution):
// /BusStops/getAllBusStops?city=&name=&sort=&order=&limit=&offset=
router.get("/getAllBusStops",selectBusStops);

router.get("/search",selectBusStops);

export default router;
