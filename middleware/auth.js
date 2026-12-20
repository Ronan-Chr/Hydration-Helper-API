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

module.exports = { requireAuth, loggedOutTokens };
