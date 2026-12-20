const express = require('express');
const { UserCondition, User, Condition } = require('../database/setup');

const validateId = require('../middleware/validateId');
const requireBody = require('../middleware/requireBody');
const { isOwnerOrAdmin } = require('../middleware/auth');
const { getPagination, pageInfo } = require('./helpers');

const router = express.Router();

// GET /api/user-conditions - Get all user conditions
// Optional: ?conditionId=, ?userId= (admins), ?page=, ?limit=
router.get('/', async (req, res, next) => {
    try {
        // Admins see everything (or one user with ?userId=), users only see their own
        const where = req.user.role === 'admin' ? {} : { userId: req.user.id };
        if (req.user.role === 'admin' && req.query.userId !== undefined) {
            where.userId = req.query.userId;
        }
        if (req.query.conditionId !== undefined) {
            where.conditionId = req.query.conditionId;
        }

        const pagination = getPagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ error: pagination.error });
        }

        const { rows: userConditions, count } = await UserCondition.findAndCountAll({
            where: where,
            order: [['id', 'ASC']],
            include: [User, Condition],
            distinct: true,
            ...pagination.options
        });

        res.json({
            message: 'User conditions retrieved successfully',
            userConditions: userConditions,
            total: count,
            ...pageInfo(pagination)
        });

    } catch (error) {
        next(error);
    }
});

// GET /api/user-conditions/:id - Get single user condition
router.get('/:id', validateId, async (req, res, next) => {
    try {
        const userCondition = await UserCondition.findByPk(req.params.id, {
            include: [User, Condition]
        });

        if (!userCondition) {
            return res.status(404).json({ error: 'User condition not found' });
        }

        // Users can only access their own data (admins can access everything)
        if (!isOwnerOrAdmin(req, userCondition.userId)) {
            return res.status(403).json({ error: 'You can only access your own data' });
        }

        res.json(userCondition);

    } catch (error) {
        next(error);
    }
});

// POST /api/user-conditions - Create new user condition
router.post('/', requireBody, async (req, res, next) => {
    try {
        const { userId, conditionId } = req.body;

        // Validate input
        if (userId === undefined || conditionId === undefined) {
            return res.status(400).json({
                error: 'userId and conditionId are required'
            });
        }

        // Users can only add records for themselves (admins can add for anyone)
        if (!isOwnerOrAdmin(req, userId)) {
            return res.status(403).json({ error: 'You can only access your own data' });
        }

        // Make sure the user exists
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(400).json({ error: `No user found with userId ${userId}` });
        }

        // Make sure the condition exists
        const condition = await Condition.findByPk(conditionId);
        if (!condition) {
            return res.status(400).json({ error: `No condition found with conditionId ${conditionId}` });
        }

        // Make sure it does not already exist
        const existing = await UserCondition.findOne({ where: { userId, conditionId } });
        if (existing) {
            return res.status(400).json({ error: 'This user already has this condition' });
        }

        // Create user condition
        const newUserCondition = await UserCondition.create({
            userId,
            conditionId
        });

        res.status(201).json({
            message: 'User condition created successfully',
            userCondition: newUserCondition
        });

    } catch (error) {
        next(error);
    }
});

// PUT /api/user-conditions/:id - Update user condition
router.put('/:id', validateId, requireBody, async (req, res, next) => {
    try {
        const { userId, conditionId } = req.body;

        // Find user condition
        const userCondition = await UserCondition.findByPk(req.params.id);

        if (!userCondition) {
            return res.status(404).json({ error: 'User condition not found' });
        }

        // Users can only access their own data (admins can access everything)
        if (!isOwnerOrAdmin(req, userCondition.userId)) {
            return res.status(403).json({ error: 'You can only access your own data' });
        }

        // Make sure the user exists if it is being changed
        if (userId !== undefined) {
            if (!isOwnerOrAdmin(req, userId)) {
                return res.status(403).json({ error: 'You can only access your own data' });
            }

            const user = await User.findByPk(userId);
            if (!user) {
                return res.status(400).json({ error: `No user found with userId ${userId}` });
            }
        }

        // Make sure the condition exists if it is being changed
        if (conditionId !== undefined) {
            const condition = await Condition.findByPk(conditionId);
            if (!condition) {
                return res.status(400).json({ error: `No condition found with conditionId ${conditionId}` });
            }
        }

        // Update user condition
        await userCondition.update({
            userId: userId !== undefined ? userId : userCondition.userId,
            conditionId: conditionId !== undefined ? conditionId : userCondition.conditionId
        });

        res.json({
            message: 'User condition updated successfully',
            userCondition: userCondition
        });

    } catch (error) {
        next(error);
    }
});

// DELETE /api/user-conditions/:id - Delete user condition
router.delete('/:id', validateId, async (req, res, next) => {
    try {
        // Find user condition
        const userCondition = await UserCondition.findByPk(req.params.id);

        if (!userCondition) {
            return res.status(404).json({ error: 'User condition not found' });
        }

        // Users can only access their own data (admins can access everything)
        if (!isOwnerOrAdmin(req, userCondition.userId)) {
            return res.status(403).json({ error: 'You can only access your own data' });
        }

        // Delete user condition
        await userCondition.destroy();

        res.json({
            message: 'User condition deleted successfully'
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
