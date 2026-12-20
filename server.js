const express = require('express');
const { db } = require('./database/setup');
const requestLogger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const { requireAuth } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const conditionRoutes = require('./routes/conditions');
const userConditionRoutes = require('./routes/userConditions');
const intakeLogRoutes = require('./routes/intakeLogs');
const goalRoutes = require('./routes/goals');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Built-in middleware for parsing JSON
app.use(express.json());

// Custom logging middleware
app.use(requestLogger);

// Test database connection
async function testConnection() {
    try {
        await db.authenticate();
        console.log('Connection to database established successfully.');
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
}

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to the Hydration Helper API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            users: '/api/users',
            conditions: '/api/conditions',
            userConditions: '/api/user-conditions',
            intakeLogs: '/api/intake-logs',
            goals: '/api/goals'
        }
    });
});

// API Routes
app.use('/api/auth', authRoutes);
// Everything below needs a login token
app.use('/api/users', requireAuth, userRoutes);
app.use('/api/conditions', requireAuth, conditionRoutes);
app.use('/api/user-conditions', requireAuth, userConditionRoutes);
app.use('/api/intake-logs', requireAuth, intakeLogRoutes);
app.use('/api/goals', requireAuth, goalRoutes);

// 404 handler
app.use(notFound);

// Error handling middleware
app.use(errorHandler);

// Only start server when running directly, not when testing
if (require.main === module) {
    // Login tokens cannot be made without a secret, so stop early with a clear message
    if (!process.env.JWT_SECRET) {
        console.error('JWT_SECRET is not set. Add it to your .env file (or Render environment variables).');
        process.exit(1);
    }

    testConnection();

    app.listen(PORT, () => {
        console.log(`Server running on port http://localhost:${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV}`);
    });
}

module.exports = app;
