const express = require('express');
const { User, Goal, IntakeLog, Condition } = require('../database/setup');

const validateId = require('../middleware/validateId');
const requireBody = require('../middleware/requireBody');

const router = express.Router();

// GET /api/users - Get all users
router.get('/', async (req, res, next) => {
    try {
        const users = await User.findAll({
            order: [['id', 'ASC']]
        });

        res.json({
            message: 'Users retrieved successfully',
            users: users,
            total: users.length
        });

    } catch (error) {
        next(error);
    }
});

// GET /api/users/:id - Get single user
router.get('/:id', validateId, async (req, res, next) => {
    try {
        const user = await User.findByPk(req.params.id, {
            include: [Goal, IntakeLog, Condition]
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(user);

    } catch (error) {
        next(error);
    }
});

// POST /api/users - Create new user
router.post('/', requireBody, async (req, res, next) => {
    try {
        const { username, email, password, weightKg, age, activityLevel, climate } = req.body;

        // Validate input
        if (username === undefined || email === undefined || weightKg === undefined || age === undefined) {
            return res.status(400).json({
                error: 'username, email, weightKg, and age are required'
            });
        }

        // Create user (the User model hashes the password before saving it)
        const newUser = await User.create({
            username,
            email,
            password,
            weightKg,
            age,
            activityLevel,
            climate
        });

        res.status(201).json({
            message: 'User created successfully',
            user: newUser
        });

    } catch (error) {
        next(error);
    }
});

// PUT /api/users/:id - Update user
router.put('/:id', validateId, requireBody, async (req, res, next) => {
    try {
        const { username, email, weightKg, age, activityLevel, climate } = req.body;

        // Find user
        const user = await User.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Update user
        await user.update({
            username: username !== undefined ? username : user.username,
            email: email !== undefined ? email : user.email,
            weightKg: weightKg !== undefined ? weightKg : user.weightKg,
            age: age !== undefined ? age : user.age,
            activityLevel: activityLevel !== undefined ? activityLevel : user.activityLevel,
            climate: climate !== undefined ? climate : user.climate
        });

        res.json({
            message: 'User updated successfully',
            user: user
        });

    } catch (error) {
        next(error);
    }
});

// DELETE /api/users/:id - Delete user
router.delete('/:id', validateId, async (req, res, next) => {
    try {
        // Find user
        const user = await User.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Delete user
        await user.destroy();

        res.json({
            message: 'User deleted successfully'
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
