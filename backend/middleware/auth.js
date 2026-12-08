import jwt from 'jsonwebtoken';
import { errorResponse } from '../services/response.js';

const verifyToken = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return errorResponse(res, 401, "No token provided", "AUTH_TOKEN_MISSING");
    }

    const token = authHeader.split(" ")[1];

    try {

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log(decoded);
        req.user = decoded;

        next();

    } catch (error) {

        return errorResponse(res, 401, "Invalid token", "AUTH_TOKEN_INVALID");

    }

};
const isAdmin = (req, res, next) => {

    if (req.user.roles !== "admin") {
        return errorResponse(res, 403, "Admin access only", "ADMIN_ACCESS_REQUIRED");
    }
    next();
};

/**
 * Optional authentication: parses the token when present but does NOT fail
 * when absent. Used by public review reads so a logged-in user's own review
 * is still sorted first.
 */
const verifyTokenOptional = (req, _res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return next();
    const token = authHeader.split(" ")[1];
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        // invalid/expired token — treat as anonymous
    }
    next();
};

const authMiddleware = {
    verifyToken,
    isAdmin,
    verifyTokenOptional
};
export{authMiddleware};
