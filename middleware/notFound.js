// 404 handler for routes that do not exist
const notFound = (req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        message: `${req.method} ${req.originalUrl} is not a valid endpoint`
    });
};

module.exports = notFound;
