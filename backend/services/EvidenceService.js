const EvidenceRepository = require('../repositories/EvidenceRepository');
const { sequelize } = require('../models');
const { parse } = require('csv-parse/sync');
const xlsx = require('xlsx');
const { v4: uuidv4 } = require('uuid');

const ALLOWED_MIMETYPES = [
  'text/csv',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
];

const EvidenceService = {
  async processUpload(file) {
    if (!file || !ALLOWED_MIMETYPES.includes(file.mimetype)) {
      const error = new Error('Invalid file type. Only CSV and Excel files are accepted.');
      error.statusCode = 400;
      throw error;
    }

    const uploadBatchId = uuidv4();
    let rows;

    try {
      if (file.mimetype === 'text/csv') {
        rows = parse(file.buffer.toString(), {
          columns: true,
          skip_empty_lines: true,
        });
      } else {
        const workbook = xlsx.read(file.buffer);
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        rows = xlsx.utils.sheet_to_json(worksheet);
      }
    } catch (parseError) {
      const error = new Error('Failed to parse file: ' + parseError.message);
      error.statusCode = 400;
      throw error;
    }

    if (!rows || rows.length === 0) {
      const error = new Error('File contains no data rows.');
      error.statusCode = 400;
      throw error;
    }

    const records = rows.map((row) => ({
      programId: row.programId || row.program_id,
      employeeRef: row.employeeRef || row.employee_ref || row.employeeId,
      source: file.originalname,
      parsedFields: row,
      uploadBatchId,
    }));

    let insertedCount = 0;

    try {
      const result = await sequelize.transaction(async (transaction) => {
        const inserted = await EvidenceRepository.insertBatch(records, transaction);
        return inserted;
      });
      insertedCount = result.length;
    } catch (bulkError) {
      const error = new Error('Failed to save evidence records: ' + bulkError.message);
      error.statusCode = 400;
      throw error;
    }

    const preview = records.slice(0, 10);

    return {
      uploadBatchId,
      total: rows.length,
      inserted: insertedCount,
      skipped: rows.length - insertedCount,
      preview,
    };
  },
};

module.exports = EvidenceService;
