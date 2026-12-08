import db from '../config/mysql.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { errorResponse, successResponse } from '../services/response.js';
import { userSql } from '../sql/userSql.js';
import mailService from '../services/emailService.js';
import { hotelOpe } from '../repository/hotelRepository.js';
import { placeOpe } from '../repository/placeRepository.js';

const addImagesToHotels = async (hotels) => Promise.all(
    hotels.map(async (hotel) => ({
        ...hotel,
        images: await hotelOpe.selectHotelImgOpe(hotel.hotel_id)
    }))
);

const addImagesToPlaces = async (places) => Promise.all(
    places.map(async (place) => ({
        ...place,
        images: await placeOpe.selectPlaceImgOpe(place.place_id)
    }))
);

const withTransaction = async (res, message, errorCode, action) => {
    let connection;

    try {
        connection = await db.promise().getConnection();
        await connection.beginTransaction();
        const response = await action(connection);
        await connection.commit();
        return response;
    } catch (err) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error('Rollback error:', rollbackError);
            }
        }
        console.error(err);
        return errorResponse(res, 500, message, errorCode);
    } finally {
        connection?.release();
    }
};

const register = async (req, res) => {
    const { name, country, email, password } = req.body;

    if (!name || !country || !email || !password) {
        return errorResponse(res, 400, 'name, country, email and password are required', 'MISSING_REGISTRATION_FIELDS');
    }

    return withTransaction(res, 'Failed to register', 'USER_REGISTER_FAILED', async (connection) => {
        const [users] = await connection.execute(userSql.selectUserByEmail, [email]);
        if (users.length > 0) {
            return errorResponse(res, 409, 'User already exists', 'DUPLICATE_EMAIL');
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const [result] = await connection.query(userSql.insertUser, [name, country, email, passwordHash]);

        const token = jwt.sign(
            { userId: result.insertId, roles: 'user' },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return successResponse(res, 201, 'Registered successfully', {
            token,
            user: { id: result.insertId, name, email, country, role: 'user' }
        });
    });
};

const logIn = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return errorResponse(res, 400, 'email and password are required', 'MISSING_LOGIN_FIELDS');
    }

    try {
        const [rows] = await db.promise().execute(userSql.selectUserByEmail, [email]);
        if (rows.length === 0) {
            return errorResponse(res, 404, 'User not found', 'USER_NOT_FOUND');
        }

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return errorResponse(res, 401, 'Incorrect email or password', 'INVALID_CREDENTIALS');
        }

        const token = jwt.sign(
            { userId: user.id, roles: user.role || 'user' },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return successResponse(res, 200, 'User logged in successfully', {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                country: user.country,
                role: user.role || 'user'
            }
        });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to log in', 'LOGIN_FAILED');
    }
};

const logOut = async (_req, res) => successResponse(res, 200, 'Logged out successfully');

const getDashboardSummary = async (req, res) => {
    const requestedLimit = Number(req.query.limit);
    const limit = Number.isInteger(requestedLimit) && requestedLimit > 0
        ? Math.min(requestedLimit, 20)
        : 5;

    try {
        const [[users], hotels, places] = await Promise.all([
            db.promise().execute(userSql.selectUserById, [req.user.userId]),
            hotelOpe.selectHotelByRatingOpe(limit, 0),
            placeOpe.selectPlaceByRatingSql(limit, 0)
        ]);

        if (users.length === 0) {
            return errorResponse(res, 404, 'User not found', 'USER_NOT_FOUND');
        }

        const user = users[0];

        return successResponse(res, 200, 'Dashboard summary fetched successfully', {
            user: { id: user.id, name: user.name, email: user.email, country: user.country },
            hotels: await addImagesToHotels(hotels),
            places: await addImagesToPlaces(places)
        });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to fetch dashboard summary', 'FETCH_DASHBOARD_SUMMARY_FAILED');
    }
};

const updateProfile = async (req, res) => {
    const { email, country } = req.body;
    if (!email || !country) {
        return errorResponse(res, 400, 'email and country are required', 'MISSING_PROFILE_FIELDS');
    }

    try {
        const [users] = await db.promise().execute(userSql.selectUserByEmail, [email]);
        if (users.length > 0 && users[0].id !== req.user.userId) {
            return errorResponse(res, 409, 'Email is already in use', 'DUPLICATE_EMAIL');
        }

        const [result] = await db.promise().query(userSql.updateUserProfile, [email, country, req.user.userId]);
        if (result.affectedRows === 0) {
            return errorResponse(res, 404, 'User not found', 'USER_NOT_FOUND');
        }

        return successResponse(res, 200, 'Profile updated successfully', {
            user: { id: req.user.userId, email, country }
        });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to update profile', 'PROFILE_UPDATE_FAILED');
    }
};

const forgetPassword = async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return errorResponse(res, 400, 'email is required', 'MISSING_EMAIL');
    }

    return withTransaction(res, 'Failed to reset password', 'PASSWORD_RESET_REQUEST_FAILED', async (connection) => {
        const [users] = await connection.execute(userSql.selectUserByEmail, [email]);
        if (users.length === 0) {
            return errorResponse(res, 404, 'User not found', 'USER_NOT_FOUND');
        }

        const otp = await mailService.otpSendMail(email, 'Password Reset OTP');
        if (!otp) {
            throw new Error('OTP could not be sent');
        }
        const userId = users[0].id;
        await connection.execute(userSql.delOtp, [userId]);
        await connection.execute(userSql.insertOtp, [otp, userId]);
        return successResponse(res, 200, 'OTP sent successfully', { email });
    });
};

const verifyOTP = async (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) {
        return errorResponse(res, 400, 'email and otp are required', 'MISSING_OTP_FIELDS');
    }

    return withTransaction(res, 'Failed to verify OTP', 'OTP_VERIFICATION_FAILED', async (connection) => {
        const [users] = await connection.execute(userSql.selectUserByEmail, [email]);
        if (users.length === 0) {
            return errorResponse(res, 404, 'User not found', 'USER_NOT_FOUND');
        }

        const userId = users[0].id;
        const [otps] = await connection.execute(userSql.selectOtp, [userId]);
        const savedOtp = otps[0];
        if (!savedOtp || savedOtp.otp_code !== otp || new Date(savedOtp.expires_at) <= new Date()) {
            return errorResponse(res, 400, 'Invalid or expired OTP', 'INVALID_OR_EXPIRED_OTP');
        }

        await connection.execute(userSql.delOtp, [userId]);
        return successResponse(res, 200, 'OTP verified successfully', { email });
    });
};

const setNewPassword = async (req, res) => {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) {
        return errorResponse(res, 400, 'email and newPassword are required', 'MISSING_PASSWORD_RESET_FIELDS');
    }

    return withTransaction(res, 'Failed to reset password', 'PASSWORD_RESET_FAILED', async (connection) => {
        const [users] = await connection.execute(userSql.selectUserByEmail, [email]);
        if (users.length === 0) {
            return errorResponse(res, 404, 'User not found', 'USER_NOT_FOUND');
        }

        const passwordHash = await bcrypt.hash(newPassword, 10);
        const [result] = await connection.query(userSql.updateUserPassword, [passwordHash, email]);
        if (result.affectedRows === 0) {
            return errorResponse(res, 404, 'User not found', 'USER_NOT_FOUND');
        }

        return successResponse(res, 200, 'Password reset successfully');
    });
};

const userController = {
    register,
    logIn,
    logOut,
    getDashboardSummary,
    updateProfile,
    forgetPassword,
    verifyOTP,
    setNewPassword
};

export { userController };
