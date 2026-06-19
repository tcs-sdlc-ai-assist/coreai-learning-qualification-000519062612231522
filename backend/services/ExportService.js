const { Op } = require('sequelize');
const { Evidence, ExceptionRecord, AuditLog, User } = require('../models');

function escapeCsvField(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const str = typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

function rowsToCsv(rows) {
  if (!rows || rows.length === 0) {
    return '';
  }
  const plain = rows.map((r) => (typeof r.toJSON === 'function' ? r.toJSON() : r));
  const headers = Object.keys(plain[0]);
  const headerLine = headers.map(escapeCsvField).join(',');
  const dataLines = plain.map((row) =>
    headers.map((h) => escapeCsvField(row[h])).join(',')
  );
  return [headerLine, ...dataLines].join('\n');
}

const ExportService = {
  async exportData(format, filters = {}) {
    const { entity = 'evidence', dateFrom, dateTo } = filters;

    let model;
    let dateField;
    let includeAssociations = [];

    switch (entity) {
      case 'exceptions':
        model = ExceptionRecord;
        dateField = 'createdAt';
        break;
      case 'audit':
        model = AuditLog;
        dateField = 'timestampUtc';
        includeAssociations = [{ model: User, as: 'user' }];
        break;
      case 'evidence':
      default:
        model = Evidence;
        dateField = 'createdAt';
        break;
    }

    const where = {};
    if (dateFrom || dateTo) {
      where[dateField] = {};
      if (dateFrom) {
        where[dateField][Op.gte] = new Date(dateFrom);
      }
      if (dateTo) {
        where[dateField][Op.lte] = new Date(dateTo);
      }
    }

    const queryOptions = { where, raw: false };
    if (includeAssociations.length > 0) {
      queryOptions.include = includeAssociations;
    }

    let rows;
    try {
      rows = await model.findAll(queryOptions);
    } catch (err) {
      const error = new Error(`Export query failed for entity "${entity}": ${err.message}`);
      error.statusCode = 500;
      throw error;
    }

    const plain = rows.map((r) => (typeof r.toJSON === 'function' ? r.toJSON() : r));
    const resolvedEntity = entity === 'exceptions' ? 'exceptions' : entity === 'audit' ? 'audit' : 'evidence';
    const timestamp = Date.now();

    if (format === 'csv') {
      const csvString = rowsToCsv(plain);
      return {
        data: csvString,
        contentType: 'text/csv',
        filename: `export-${resolvedEntity}-${timestamp}.csv`,
      };
    }

    return {
      data: JSON.stringify(plain, null, 2),
      contentType: 'application/json',
      filename: `export-${resolvedEntity}-${timestamp}.json`,
    };
  },
};

module.exports = ExportService;
