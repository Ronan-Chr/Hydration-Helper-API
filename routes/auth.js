const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../database/setup');

const requireBody = require('../middleware/requireBody');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Make a login token that says "this is user #id" and expires in 7 days.
// The version lets logout cancel every token made before it.
const makeToken = (user) => {
    return jwt.sign({ userId: user.id, role: user.role, version: user.tokenVersion }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// POST /api/auth/register - Create an account and log in
router.post('/register', requireBody, async (req, res, next) => {
    try {
        const { username, email, password, weightKg, age, activityLevel, climate } = req.body;

        // Validate input
        if (username === undefined || email === undefined || password === undefined || weightKg === undefined || age === undefined) {
            return res.status(400).json({
                error: 'username, email, password, weightKg, and age are required'
            });
        }

        // Everyone who signs up is a regular user. Only an admin can make another admin.
        const newUser = await User.create({
            username,
            email,
            password,
            weightKg,
            age,
            activityLevel,
            climate,
            role: 'user'
        });

        res.status(201).json({
            message: 'User registered successfully',
            user: newUser,
            token: makeToken(newUser)
        });

    } catch (error) {
        next(error);
    }
});

// POST /api/auth/login - Log in and get a token
router.post('/login', requireBody, async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (email === undefined || password === undefined) {
            return res.status(400).json({
                error: 'email and password are required'
            });
        }

        const user = await User.findOne({ where: { email } });
        const passwordMatches = user && (await bcrypt.compare(String(password), user.password));

        // Same message for a wrong email or wrong password, so nobody can tell which emails have accounts
        if (!passwordMatches) {
            return res.status(401).json({ error: 'Wrong email or password' });
        }

        res.json({
            message: 'Logged in successfully',
            user: user,
            token: makeToken(user)
        });

    } catch (error) {
        next(error);
    }
});

// POST /api/auth/logout - Log out so the token stops working
router.post('/logout', requireAuth, async (req, res, next) => {
    try {
        const user = await User.findByPk(req.user.id);
        await user.increment('tokenVersion');

        res.json({
            message: 'Logged out successfully'
        });

    } catch (error) {
        next(error);
    }
});

// GET /api/auth/me - Get the logged in user
router.get('/me', requireAuth, async (req, res, next) => {
    try {
        const user = await User.findByPk(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(user);

    } catch (error) {
        next(error);
    }
});

module.exports = router;
