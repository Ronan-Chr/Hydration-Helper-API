// Auth middleware: runs before protected routes.
// Checks the login token (JWT) sent in the Authorization header and finds out who the user is.
const jwt = require('jsonwebtoken');
const { User } = require('../database/setup');

const requireAuth = async (req, res, next) => {
    const header = req.headers.authorization || ''; // looks like "Bearer <token>"
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
        return res.status(401).json({ error: 'Please log in first' });
    }

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({ error: 'Your session expired. Please log in again' });
    }

    try {
        // Look the user up each time, so logging out or deleting the account works right away
        const user = await User.findByPk(payload.userId);
        if (!user || user.tokenVersion !== payload.version) {
            return res.status(401).json({ error: 'Your session expired. Please log in again' });
        }

        req.user = { id: user.id, role: user.role }; // routes can now use req.user
        next();
    } catch (error) {
        next(error);
    }
};

// Role middleware: only lets users with one of these roles through (use after requireAuth)
// Example: router.post('/', requireRole('admin'), ...)
const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'You do not have permission to do that' });
        }
        next();
    };
};

// Ownership check: admins can access anything, users can only access their own data
const isOwnerOrAdmin = (req, userId) => {
    return req.user.role === 'admin' || Number(userId) === req.user.id;
};

module.exports = { requireAuth, requireRole, isOwnerOrAdmin };
