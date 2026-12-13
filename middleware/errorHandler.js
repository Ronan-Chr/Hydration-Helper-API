// Error handling middleware
const errorHandler = (err, req, res, next) => {
    // Invalid JSON in the request body
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'Invalid JSON',
            message: 'The request body must be valid JSON'
        });
    }

    console.error('Unhandled error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
};

module.exports = errorHandler;
