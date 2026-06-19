const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config');
const { sequelize } = require('./models');
const { sync } = require('./db/database');
const { seedDatabase } = require('./db/seed');
const { registerAuditHooks } = require('./db/hooks');
const logger = require('./utils/logger');
const rateLimiter = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const programRoutes = require('./routes/programRoutes');
const policyRoutes = require('./routes/policyRoutes');
const evidenceRoutes = require('./routes/evidenceRoutes');
const exceptionRoutes = require('./routes/exceptionRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const alertRoutes = require('./routes/alertRoutes');
const auditRoutes = require('./routes/auditRoutes');
const exportRoutes = require('./routes/exportRoutes');
const healthRoutes = require('./routes/healthRoutes');

const app = express();

// Security & parsing
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(rateLimiter);

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    logger.info({
      method: req.method,
      path: req.path,
      status: res.statusCode,
      latency: Date.now() - start,
      userId: req.user?.id,
    });
  });
  next();
});

// Health check (root, no auth)
app.use('/health', healthRoutes);

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/programs', programRoutes);
app.use('/api/policies', policyRoutes);
app.use('/api/evidence', evidenceRoutes);
app.use('/api/exceptions', exceptionRoutes);
app.use('/api/stats', analyticsRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/export', exportRoutes);

// Serve frontend static files
app.use(express.static(path.join(__dirname, 'public')));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
async function start() {
  try {
    await sync();
    registerAuditHooks();
    await seedDatabase();
    app.listen(config.port, () => {
      logger.info(`Core.AI server running on port ${config.port}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
