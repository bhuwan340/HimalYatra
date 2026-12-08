//Confuging Cloudanary
//to setup run set CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME (windows) in Terminal
//to setup  run export CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME (linux) in Terminal
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

export{cloudinary};