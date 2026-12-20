// Auth middleware: runs before protected routes.
// Checks the login token (JWT) sent in the Authorization header and finds out who the user is.
const jwt = require('jsonwebtoken');

// Tokens from users who logged out. They stop working right away instead of waiting to expire.
const loggedOutTokens = new Set();

const requireAuth = (req, res, next) => {
    const header = req.headers.authorization || ''; // looks like "Bearer <token>"
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
        return res.status(401).json({ error: 'Please log in first' });
    }

    if (loggedOutTokens.has(token)) {
        return res.status(401).json({ error: 'You have been logged out. Please log in again' });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.user = { id: payload.userId, role: payload.role }; // routes can now use req.user
        req.token = token;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Your session expired. Please log in again' });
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

module.exports = { requireAuth, requireRole, isOwnerOrAdmin, loggedOutTokens };
