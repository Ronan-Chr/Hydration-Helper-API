const express = require('express');
const { Op } = require('sequelize');
const { Condition, User } = require('../database/setup');

const validateId = require('../middleware/validateId');
const requireBody = require('../middleware/requireBody');
const { requireRole } = require('../middleware/auth');
const { getPagination, pageInfo } = require('./helpers');

const router = express.Router();

// GET /api/conditions - Get all conditions
// Optional: ?search= (name), ?adjustmentType=multiplier|flat, ?requiresDoctor=true|false, ?page=, ?limit=
router.get('/', async (req, res, next) => {
    try {
        const { search, adjustmentType, requiresDoctor } = req.query;
        const where = {};

        if (search) {
            where.name = { [Op.like]: `%${search}%` };
        }
        if (adjustmentType) {
            if (!['multiplier', 'flat'].includes(adjustmentType)) {
                return res.status(400).json({ error: 'adjustmentType must be multiplier or flat' });
            }
            where.adjustmentType = adjustmentType;
        }
        if (requiresDoctor !== undefined) {
            if (!['true', 'false'].includes(requiresDoctor)) {
                return res.status(400).json({ error: 'requiresDoctor must be true or false' });
            }
            where.requiresDoctor = requiresDoctor === 'true';
        }

        const pagination = getPagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ error: pagination.error });
        }

        const { rows: conditions, count } = await Condition.findAndCountAll({
            where: where,
            order: [['id', 'ASC']],
            ...pagination.options
        });

        res.json({
            message: 'Conditions retrieved successfully',
            conditions: conditions,
            total: count,
            ...pageInfo(pagination)
        });

    } catch (error) {
        next(error);
    }
});

// GET /api/conditions/:id - Get single condition
router.get('/:id', validateId, async (req, res, next) => {
    try {
        const condition = await Condition.findByPk(req.params.id, {
            include: [User]
        });

        if (!condition) {
            return res.status(404).json({ error: 'Condition not found' });
        }

        res.json(condition);

    } catch (error) {
        next(error);
    }
});

// POST /api/conditions - Create new condition (admin only)
router.post('/', requireRole('admin'), requireBody, async (req, res, next) => {
    try {
        const { name, adjustmentType, adjustmentValue, sourceUrl, requiresDoctor } = req.body;

        // Validate input
        if (name === undefined || adjustmentType === undefined || adjustmentValue === undefined || sourceUrl === undefined) {
            return res.status(400).json({
                error: 'name, adjustmentType, adjustmentValue, and sourceUrl are required'
            });
        }

        // Create condition
        const newCondition = await Condition.create({
            name,
            adjustmentType,
            adjustmentValue,
            sourceUrl,
            requiresDoctor
        });

        res.status(201).json({
            message: 'Condition created successfully',
            condition: newCondition
        });

    } catch (error) {
        next(error);
    }
});

// PUT /api/conditions/:id - Update condition (admin only)
router.put('/:id', validateId, requireRole('admin'), requireBody, async (req, res, next) => {
    try {
        const { name, adjustmentType, adjustmentValue, sourceUrl, requiresDoctor } = req.body;

        // Find condition
        const condition = await Condition.findByPk(req.params.id);

        if (!condition) {
            return res.status(404).json({ error: 'Condition not found' });
        }

        // Update condition
        await condition.update({
            name: name !== undefined ? name : condition.name,
            adjustmentType: adjustmentType !== undefined ? adjustmentType : condition.adjustmentType,
            adjustmentValue: adjustmentValue !== undefined ? adjustmentValue : condition.adjustmentValue,
            sourceUrl: sourceUrl !== undefined ? sourceUrl : condition.sourceUrl,
            requiresDoctor: requiresDoctor !== undefined ? requiresDoctor : condition.requiresDoctor
        });

        res.json({
            message: 'Condition updated successfully',
            condition: condition
        });

    } catch (error) {
        next(error);
    }
});

// DELETE /api/conditions/:id - Delete condition (admin only)
router.delete('/:id', validateId, requireRole('admin'), async (req, res, next) => {
    try {
        // Find condition
        const condition = await Condition.findByPk(req.params.id);

        if (!condition) {
            return res.status(404).json({ error: 'Condition not found' });
        }

        // Delete condition
        await condition.destroy();

        res.json({
            message: 'Condition deleted successfully'
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
