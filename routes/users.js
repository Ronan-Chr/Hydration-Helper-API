const express = require('express');
const { Op } = require('sequelize');
const { User, Goal, IntakeLog, Condition } = require('../database/setup');

const validateId = require('../middleware/validateId');
const requireBody = require('../middleware/requireBody');
const { requireRole, isOwnerOrAdmin } = require('../middleware/auth');
const { getPagination, pageInfo, isValidDate, dayRange } = require('./helpers');

// Allowed values for the activityLevel and climate filters (same as the User model)
const ACTIVITY_LEVELS = ['sedentary', 'light', 'moderate', 'active', 'very_active'];
const CLIMATES = ['cold', 'temperate', 'hot', 'humid'];

const router = express.Router();

// GET /api/users - Get all users (admin only)
// Optional: ?search= (username or email), ?activityLevel=, ?climate=, ?page=, ?limit=
router.get('/', requireRole('admin'), async (req, res, next) => {
    try {
        const { search, activityLevel, climate } = req.query;
        const where = {};

        if (search) {
            where[Op.or] = [
                { username: { [Op.like]: `%${search}%` } },
                { email: { [Op.like]: `%${search}%` } }
            ];
        }
        if (activityLevel) {
            if (!ACTIVITY_LEVELS.includes(activityLevel)) {
                return res.status(400).json({ error: `activityLevel must be one of: ${ACTIVITY_LEVELS.join(', ')}` });
            }
            where.activityLevel = activityLevel;
        }
        if (climate) {
            if (!CLIMATES.includes(climate)) {
                return res.status(400).json({ error: `climate must be one of: ${CLIMATES.join(', ')}` });
            }
            where.climate = climate;
        }

        const pagination = getPagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ error: pagination.error });
        }

        const { rows: users, count } = await User.findAndCountAll({
            where: where,
            order: [['id', 'ASC']],
            ...pagination.options
        });

        res.json({
            message: 'Users retrieved successfully',
            users: users,
            total: count,
            ...pageInfo(pagination)
        });

    } catch (error) {
        next(error);
    }
});

// GET /api/users/:id/progress - How much water the user drank on a day compared to their goal
// Optional: ?date=YYYY-MM-DD (defaults to today)
router.get('/:id/progress', validateId, async (req, res, next) => {
    try {
        const date = req.query.date || new Date().toISOString().slice(0, 10);
        if (!isValidDate(date)) {
            return res.status(400).json({ error: 'date must be written as YYYY-MM-DD' });
        }

        const user = await User.findByPk(req.params.id, { include: [Goal] });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Users can only access their own data (admins can access everything)
        if (!isOwnerOrAdmin(req, user.id)) {
            return res.status(403).json({ error: 'You can only access your own data' });
        }

        if (!user.Goal) {
            return res.status(404).json({ error: 'This user does not have a goal yet' });
        }

        // Add up every intake log from that day
        const { start, end } = dayRange(date);
        const totalMl = await IntakeLog.sum('amountMl', {
            where: { userId: user.id, loggedAt: { [Op.gte]: start, [Op.lt]: end } }
        }) || 0;

        const dailyGoalMl = user.Goal.dailyGoalMl;

        res.json({
            message: 'Progress retrieved successfully',
            userId: user.id,
            date: date,
            dailyGoalMl: dailyGoalMl,
            totalMl: totalMl,
            remainingMl: Math.max(dailyGoalMl - totalMl, 0),
            percentComplete: Math.round((totalMl / dailyGoalMl) * 100),
            goalReached: totalMl >= dailyGoalMl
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

        // Users can only access their own data (admins can access everything)
        if (!isOwnerOrAdmin(req, user.id)) {
            return res.status(403).json({ error: 'You can only access your own data' });
        }

        res.json(user);

    } catch (error) {
        next(error);
    }
});

// POST /api/users - Create new user (admin only, can set the role)
router.post('/', requireRole('admin'), requireBody, async (req, res, next) => {
    try {
        const { username, email, password, weightKg, age, activityLevel, climate, role } = req.body;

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
            climate,
            role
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
        const { username, email, password, weightKg, age, activityLevel, climate, role } = req.body;

        // Find user
        const user = await User.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Users can only access their own data (admins can access everything)
        if (!isOwnerOrAdmin(req, user.id)) {
            return res.status(403).json({ error: 'You can only access your own data' });
        }

        // Update user
        await user.update({
            username: username !== undefined ? username : user.username,
            email: email !== undefined ? email : user.email,
            weightKg: weightKg !== undefined ? weightKg : user.weightKg,
            age: age !== undefined ? age : user.age,
            activityLevel: activityLevel !== undefined ? activityLevel : user.activityLevel,
            climate: climate !== undefined ? climate : user.climate,
            password: password !== undefined ? password : user.password,
            // Only an admin can change someone's role
            role: role !== undefined && req.user.role === 'admin' ? role : user.role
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

        // Users can only access their own data (admins can access everything)
        if (!isOwnerOrAdmin(req, user.id)) {
            return res.status(403).json({ error: 'You can only access your own data' });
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
