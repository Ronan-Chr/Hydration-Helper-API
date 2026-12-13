// Make sure POST and PUT requests send a JSON body
const requireBody = (req, res, next) => {
    if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({
            error: 'Request body is required',
            message: 'Send the data as JSON in the request body'
        });
    }

    next();
};

module.exports = requireBody;
