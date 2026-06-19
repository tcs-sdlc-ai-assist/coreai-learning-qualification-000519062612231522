const express = require('express');
const AuditLogService = require('../services/AuditLogService');
const { verifyJWT } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', verifyJWT, async (req, res, next) => {
  try {
    const { limit = 50, offset = 0, entity, action } = req.query;
    const filters = {};
    if (entity) {
      filters.entity = entity;
    }
    if (action) {
      filters.action = action;
    }
    const result = await AuditLogService.getLogs(
      filters,
      parseInt(limit, 10),
      parseInt(offset, 10)
    );
    return res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
