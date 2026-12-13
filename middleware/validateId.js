// Make sure the :id in the URL is a positive whole number before hitting the database
const validateId = (req, res, next) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'Invalid ID',
            message: 'ID must be a positive whole number'
        });
    }

    next();
};

module.exports = validateId;
