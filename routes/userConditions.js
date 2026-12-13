const express = require('express');
const { UserCondition, User, Condition } = require('../database/setup');

const validateId = require('../middleware/validateId');

const router = express.Router();

// GET /api/user-conditions - Get all user conditions
router.get('/', async (req, res) => {
    try {
        const userConditions = await UserCondition.findAll({
            order: [['id', 'ASC']],
            include: [User, Condition]
        });

        res.json({
            message: 'User conditions retrieved successfully',
            userConditions: userConditions,
            total: userConditions.length
        });

    } catch (error) {
        console.error('Error fetching user conditions:', error);
        res.status(500).json({ error: 'Failed to fetch user conditions' });
    }
});

// GET /api/user-conditions/:id - Get single user condition
router.get('/:id', validateId, async (req, res) => {
    try {
        const userCondition = await UserCondition.findByPk(req.params.id, {
            include: [User, Condition]
        });

        if (!userCondition) {
            return res.status(404).json({ error: 'User condition not found' });
        }

        res.json(userCondition);

    } catch (error) {
        console.error('Error fetching user condition:', error);
        res.status(500).json({ error: 'Failed to fetch user condition' });
    }
});

// POST /api/user-conditions - Create new user condition
router.post('/', async (req, res) => {
    try {
        const { userId, conditionId } = req.body;

        // Validate input
        if (userId === undefined || conditionId === undefined) {
            return res.status(400).json({
                error: 'userId and conditionId are required'
            });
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
        console.error('Error creating user condition:', error);
        res.status(500).json({ error: 'Failed to create user condition' });
    }
});

// PUT /api/user-conditions/:id - Update user condition
router.put('/:id', validateId, async (req, res) => {
    try {
        const { userId, conditionId } = req.body;

        // Find user condition
        const userCondition = await UserCondition.findByPk(req.params.id);

        if (!userCondition) {
            return res.status(404).json({ error: 'User condition not found' });
        }

        // Make sure the user exists if it is being changed
        if (userId !== undefined) {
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
        console.error('Error updating user condition:', error);
        res.status(500).json({ error: 'Failed to update user condition' });
    }
});

// DELETE /api/user-conditions/:id - Delete user condition
router.delete('/:id', validateId, async (req, res) => {
    try {
        // Find user condition
        const userCondition = await UserCondition.findByPk(req.params.id);

        if (!userCondition) {
            return res.status(404).json({ error: 'User condition not found' });
        }

        // Delete user condition
        await userCondition.destroy();

        res.json({
            message: 'User condition deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting user condition:', error);
        res.status(500).json({ error: 'Failed to delete user condition' });
    }
});

module.exports = router;
