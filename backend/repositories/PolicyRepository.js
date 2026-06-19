const { Policy, Program, PolicyVersion } = require('../models');

class PolicyRepository {
  async create(data) {
    return Policy.create(data);
  }

  async findAll(filters = {}) {
    const where = {};

    if (filters.programId) {
      where.programId = filters.programId;
    }

    return Policy.findAll({
      where,
      include: [{ model: Program, as: 'program' }],
      order: [['createdAt', 'DESC']],
    });
  }

  async findById(id) {
    return Policy.findByPk(id, {
      include: [
        { model: Program, as: 'program' },
        {
          model: PolicyVersion,
          as: 'versions',
          order: [['versionNo', 'DESC']],
        },
      ],
    });
  }

  async update(id, data) {
    const policy = await Policy.findByPk(id);
    if (!policy) {
      return null;
    }
    return policy.update(data);
  }

  async destroy(id) {
    const deleted = await Policy.destroy({ where: { id } });
    return deleted;
  }
}

module.exports = new PolicyRepository();
