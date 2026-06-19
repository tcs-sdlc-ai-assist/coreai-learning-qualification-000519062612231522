const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const ExceptionService = require('../services/ExceptionService');
const { verifyJWT, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get(
  '/',
  verifyJWT,
  [query('state').optional().isString()],
  async (req, res, next) => {
    try {
      const exceptions = await ExceptionService.listExceptions({
        state: req.query.state,
      });
      return res.json(exceptions);
    } catch (error) {
      if (error.statusCode) {
        res.status(error.statusCode);
      }
      next(error);
    }
  }
);

router.put(
  '/:id',
  verifyJWT,
  requireRole('Admin', 'Qualifications', 'Reviewer'),
  [
    param('id').isInt(),
    body('decision').isIn(['Approved', 'Overridden', 'Rejected']),
    body('justificationText').optional().isString(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await ExceptionService.processDecision(
        req.params.id,
        req.body.decision,
        req.body.justificationText,
        req.user.id
      );
      return res.json(result);
    } catch (error) {
      if (error.statusCode) {
        res.status(error.statusCode);
      }
      next(error);
    }
  }
);

module.exports = router;
