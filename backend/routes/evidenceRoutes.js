const express = require('express');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const EvidenceService = require('../services/EvidenceService');
const ValidationService = require('../services/ValidationService');
const { verifyJWT, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      'text/csv',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only CSV and Excel files are accepted.'));
    }
  },
});

router.post(
  '/upload',
  verifyJWT,
  requireRole('Admin', 'Qualifications'),
  (req, res, next) => {
    upload.single('file')(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({ error: 'File size exceeds the 10MB limit.' });
        }
        return res.status(400).json({ error: err.message });
      }
      next();
    });
  },
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded.' });
      }

      const result = await EvidenceService.processUpload(req.file);
      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/validate',
  verifyJWT,
  requireRole('Admin', 'Qualifications'),
  [body('uploadBatchId').notEmpty().withMessage('uploadBatchId is required')],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await ValidationService.validateBatch(req.body.uploadBatchId);
      return res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
