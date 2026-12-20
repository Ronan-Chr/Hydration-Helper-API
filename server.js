const express = require('express');
const { db } = require('./database/setup');
const requestLogger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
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
app.use('/api/users', userRoutes);
app.use('/api/conditions', conditionRoutes);
app.use('/api/user-conditions', userConditionRoutes);
app.use('/api/intake-logs', intakeLogRoutes);
app.use('/api/goals', goalRoutes);

// 404 handler
app.use(notFound);

// Error handling middleware
app.use(errorHandler);

// Only start server when running directly, not when testing
if (require.main === module) {
    testConnection();

    app.listen(PORT, () => {
        console.log(`Server running on port http://localhost:${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV}`);
    });
}

module.exports = app;
