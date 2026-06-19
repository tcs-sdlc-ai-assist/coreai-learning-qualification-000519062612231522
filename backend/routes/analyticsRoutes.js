const express = require('express');
const AnalyticsService = require('../services/AnalyticsService');
const { verifyJWT } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/compliance', verifyJWT, async (req, res, next) => {
  try {
    const stats = await AnalyticsService.getComplianceStats(req.user.role);
    return res.json(stats);
  } catch (error) {
    next(error);
  }
});

router.get('/exception-patterns', verifyJWT, async (req, res, next) => {
  try {
    const patterns = await AnalyticsService.getExceptionPatterns(req.user.role);
    return res.json(patterns);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
