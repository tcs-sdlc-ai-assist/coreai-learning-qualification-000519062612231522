const express = require('express');
const { sequelize } = require('../models');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    await sequelize.authenticate();
    return res.json({ status: 'ok', timestamp: new Date().toISOString() });
  } catch (error) {
    return res
      .status(503)
      .json({ status: 'error', message: 'Database connection failed' });
  }
});

module.exports = router;
