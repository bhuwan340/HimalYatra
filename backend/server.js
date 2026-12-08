import express from 'express';
import cors from 'cors';
import "dotenv/config";
import adminRoutes from './Routes/adminRotes.js';
import userRoutes from './Routes/userRoutes.js';
import getHotelsRoutes from './Routes/getHotelRoutes.js';
import getPlacesRoutes from './Routes/getPalceRoutes.js';
import getBusRoutes from './Routes/getBusRoutes.js';
import tripRoutes     from './Routes/tripRoutes.js';
import reviewRoutes from './Routes/reviewRoutes.js';
import osrmRoutes from './Routes/osrmRoutes.js';
import db from './config/mysql.js';
const app = express();

app.use(express.json());

// CORS origins are now configurable via the CORS_ORIGINS env var
// (comma-separated). Default keeps the original http://localhost:5173.
const corsOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: corsOrigins
}));

app.use('/admin', adminRoutes);
app.use('/user', userRoutes);
app.use('/Hotels', getHotelsRoutes);
app.use('/Places', getPlacesRoutes);
app.use('/BusStops', getBusRoutes);
app.use('/trips', tripRoutes);
app.use('/reviews', reviewRoutes);
app.use('/route', osrmRoutes);

app.listen(process.env.PORT || 5000, async () => {
    try {
        const connection = await db.promise().getConnection();
        console.log("Connected to the database");
        console.log("DB_NAME:", process.env.DB_NAME);
        const [rows] = await connection.query("SELECT DATABASE() AS db");
        console.log(rows);
        connection.release(); 
    } catch (err) {
        console.error("Error connecting to the database:", err);
    }

    console.log(`Server is Running at http://localhost:${process.env.PORT || 5000}/`);
});
