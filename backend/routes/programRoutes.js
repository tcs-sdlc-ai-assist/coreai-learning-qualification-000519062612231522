const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const ProgramService = require('../services/ProgramService');
const { verifyJWT, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyJWT);

router.get(
  '/',
  [
    query('status').optional().isString().trim(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const filters = {};
      if (req.query.status) {
        filters.status = req.query.status;
      }

      const programs = await ProgramService.listPrograms(filters);
      return res.json(programs);
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/',
  requireRole('Admin', 'Qualifications'),
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('targetAudience').notEmpty().withMessage('Target audience is required'),
    body('dueDateLogic').notEmpty().withMessage('Due date logic is required'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const program = await ProgramService.createProgram(req.body);
      return res.status(201).json(program);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  '/:id',
  [
    param('id').isInt().withMessage('ID must be an integer'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const program = await ProgramService.getProgram(req.params.id);
      return res.json(program);
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  '/:id',
  requireRole('Admin', 'Qualifications'),
  [
    param('id').isInt().withMessage('ID must be an integer'),
    body('name').notEmpty().withMessage('Name is required'),
    body('targetAudience').notEmpty().withMessage('Target audience is required'),
    body('dueDateLogic').notEmpty().withMessage('Due date logic is required'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const program = await ProgramService.updateProgram(req.params.id, req.body);
      return res.json(program);
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  '/:id',
  requireRole('Admin'),
  [
    param('id').isInt().withMessage('ID must be an integer'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      await ProgramService.deleteProgram(req.params.id);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
