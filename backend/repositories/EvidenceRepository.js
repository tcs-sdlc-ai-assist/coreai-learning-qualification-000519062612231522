const { Evidence, sequelize } = require('../models');

const EvidenceRepository = {
  async insertBatch(records, transaction) {
    const results = await Evidence.bulkCreate(records, {
      transaction,
      ignoreDuplicates: true,
    });
    return results;
  },

  async findByBatch(batchId) {
    const evidence = await Evidence.findAll({
      where: { uploadBatchId: batchId },
    });
    return evidence;
  },

  async findAll(filters = {}) {
    const where = {};

    if (filters.programId) {
      where.programId = filters.programId;
    }

    if (filters.uploadBatchId) {
      where.uploadBatchId = filters.uploadBatchId;
    }

    const evidence = await Evidence.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });

    return evidence;
  },

  async findById(id) {
    const evidence = await Evidence.findByPk(id);
    return evidence;
  },
};

module.exports = EvidenceRepository;
