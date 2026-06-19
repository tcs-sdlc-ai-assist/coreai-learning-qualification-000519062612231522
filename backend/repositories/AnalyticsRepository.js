const { Evidence, ExceptionRecord, Program, sequelize } = require('../models');
const { fn, col, literal } = require('sequelize');

class AnalyticsRepository {
  async getComplianceStats() {
    const totalPrograms = await Program.count();
    const totalEvidence = await Evidence.count();
    const totalExceptions = await ExceptionRecord.count();

    const approvedCount = await ExceptionRecord.count({
      where: { state: 'Approved' },
    });
    const rejectedCount = await ExceptionRecord.count({
      where: { state: 'Rejected' },
    });
    const pendingCount = await ExceptionRecord.count({
      where: { state: 'Pending' },
    });

    const complianceRate =
      totalEvidence > 0
        ? ((totalEvidence - pendingCount) / totalEvidence * 100).toFixed(1)
        : '0.0';

    return {
      totalPrograms,
      totalEvidence,
      totalExceptions,
      approvedCount,
      rejectedCount,
      pendingCount,
      complianceRate,
    };
  }

  async getExceptionPatterns() {
    return ExceptionRecord.findAll({
      attributes: [
        'confidence',
        'state',
        [fn('COUNT', col('id')), 'count'],
      ],
      group: ['confidence', 'state'],
      raw: true,
    });
  }
}

module.exports = new AnalyticsRepository();
