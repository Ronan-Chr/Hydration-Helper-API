// Error handling middleware
const errorHandler = (err, req, res, next) => {
    // Invalid JSON in the request body
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'Invalid JSON',
            message: 'The request body must be valid JSON'
        });
    }

    // Duplicate value in a unique field (like an email that is already used)
    if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
            error: 'Duplicate value',
            message: err.errors.length > 1
                ? `That ${err.errors.map(error => error.path).join(' and ')} combination already exists`
                : `${err.errors[0].path} must be unique`
        });
    }

    // Model validation failed (like amountMl over 5000)
    if (err.name === 'SequelizeValidationError') {
        return res.status(400).json({
            error: 'Validation failed',
            messages: err.errors.map(error => error.message)
        });
    }

    // A userId or conditionId that does not exist
    if (err.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({
            error: 'Invalid reference',
            message: 'A related record with that ID does not exist'
        });
    }

    // The database could not be reached
    if (err.name === 'SequelizeConnectionError' || err.name === 'SequelizeConnectionRefusedError') {
        console.error('Database connection error:', err);
        return res.status(503).json({
            error: 'Database unavailable',
            message: 'Unable to connect to the database. Please try again later.'
        });
    }

    // Any other database problem (like a missing table)
    if (err.name === 'SequelizeDatabaseError') {
        console.error('Database error:', err);
        return res.status(500).json({
            error: 'Database error',
            message: 'There was a problem reading from or writing to the database. Try running npm run setup.'
        });
    }

    console.error('Unhandled error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
};

module.exports = errorHandler;
