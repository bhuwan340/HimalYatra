import express from 'express';
import{upload} from '../config/multer.js'
const router=express.Router();

import {hotelController} from '../controller/hotelCon.js';

const {selectHotelById,selectHotelByCity,selectHotelByCategory,selectHotelByPriceCategory,selectHotels}=hotelController;

router.get("/getHotelById/:hotel_id",selectHotelById);

router.get("/getHotelByCity/:city",selectHotelByCity);

router.get("/getHotelByCategory/:category",selectHotelByCategory);

router.get("/getHotelByPriceCategory/:price_category",selectHotelByPriceCategory);

// Combined filters + sorting + total (missing-API resolution):
// /Hotels/?city=&hotel_category=&price_category=&min_rating=&name=&sort=&order=&limit=&offset=
router.get("/",selectHotels);

router.get("/search",selectHotels);


export default router;
