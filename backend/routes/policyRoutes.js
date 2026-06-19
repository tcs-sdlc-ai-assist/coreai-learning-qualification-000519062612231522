const express = require('express');
const { body, param, validationResult } = require('express-validator');
const PolicyService = require('../services/PolicyService');
const { verifyJWT, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyJWT);

router.get(
  '/',
  async (req, res, next) => {
    try {
      const policies = await PolicyService.listPolicies(req.query);
      return res.json(policies);
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/',
  requireRole('Admin', 'Qualifications'),
  [
    body('programId').isInt().withMessage('Program ID must be an integer'),
    body('minimumScore').isInt().withMessage('Minimum score must be an integer'),
    body('retakeLogic').notEmpty().withMessage('Retake logic is required'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const policy = await PolicyService.createPolicy(req.body);
      return res.status(201).json(policy);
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

      const policy = await PolicyService.getPolicy(req.params.id);
      return res.json(policy);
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
    body('programId').isInt().withMessage('Program ID must be an integer'),
    body('minimumScore').isInt().withMessage('Minimum score must be an integer'),
    body('retakeLogic').notEmpty().withMessage('Retake logic is required'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const policy = await PolicyService.updatePolicy(req.params.id, req.body);
      return res.json(policy);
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

      await PolicyService.deletePolicy(req.params.id);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  '/:id/versions',
  [
    param('id').isInt().withMessage('ID must be an integer'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const versions = await PolicyService.getPolicyVersions(req.params.id);
      return res.json(versions);
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
