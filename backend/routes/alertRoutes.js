const express = require('express');
const { param, validationResult } = require('express-validator');
const AlertService = require('../services/AlertService');
const { verifyJWT } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/unread', verifyJWT, async (req, res, next) => {
  try {
    const alerts = await AlertService.getUnreadAlerts(req.user.id);
    return res.json(alerts);
  } catch (error) {
    next(error);
  }
});

router.put(
  '/:id/read',
  verifyJWT,
  [param('id').isInt()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      await AlertService.markAlertRead(req.params.id, req.user.id);
      return res.json({ success: true });
    } catch (error) {
      if (error.status) {
        res.status(error.status);
      }
      next(error);
    }
  }
);

module.exports = router;
