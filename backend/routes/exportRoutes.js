const express = require('express');
const ExportService = require('../services/ExportService');
const { verifyJWT } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', verifyJWT, async (req, res, next) => {
  try {
    const { format = 'json', entity = 'evidence', dateFrom, dateTo } = req.query;
    const result = await ExportService.exportData(format, {
      entity,
      dateFrom,
      dateTo,
    });
    res.setHeader('Content-Type', result.contentType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${result.filename}"`
    );
    return res.send(result.data);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
