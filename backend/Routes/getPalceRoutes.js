import express from 'express';
import{upload} from '../config/multer.js'
const router=express.Router();

import {placeController} from '../controller/placeCon.js';

const {selectPlaceById,selectPlaceByCity,selectPlaceByCategory,selectPlaceByRating,selectPlaces}=placeController;

router.get("/getPlaceById/:place_id",selectPlaceById);

router.get("/getPlaceByCity/:city",selectPlaceByCity);

router.get("/getPlaceByCategory/:category",selectPlaceByCategory);

router.get("/getPlaceByRating",selectPlaceByRating);

// Combined filters + sorting + total (missing-API resolution):
// /Places/getAllPlaces?city=&category=&min_rating=&name=&sort=&order=&limit=&offset=
router.get("/getAllPlaces",selectPlaces);

router.get("/search",selectPlaces);

export default router;
