/**
 * Send the standard successful API response.
 */
const successResponse = (res, status = 200, message = 'Success', data = null) => {
    return res.status(status).json({
        success: true,
        message,
        data
    });
};

/**
 * Send the standard failed API response.
 */
const errorResponse = (res, status = 500, message = 'Internal server error', errorCode = null) => {
    return res.status(status).json({
        success: false,
        message,
        errorCode,
        data: null
    });
};

export { successResponse, errorResponse };
