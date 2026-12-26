const errorHandler = (err, req, res, next) => {

    console.error('Error:', err.message);

    // Duplicate email error
    if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            success: false,
            message: 'This email address already exists'
        });
    }

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message: statusCode === 500
            ? 'Internal Server Error'
            : err.message
    });
};

module.exports = errorHandler;