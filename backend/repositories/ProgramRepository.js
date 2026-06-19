const { Program, Policy } = require('../models');

const ProgramRepository = {
  async create(data) {
    const program = await Program.create(data);
    return program;
  },

  async findAll(filters = {}) {
    const where = {};

    if (filters.status) {
      where.status = filters.status;
    }

    const programs = await Program.findAll({
      where,
      include: [{ model: Policy, as: 'policies' }],
      order: [['createdAt', 'DESC']],
    });

    return programs;
  },

  async findById(id) {
    const program = await Program.findByPk(id, {
      include: [{ model: Policy, as: 'policies' }],
    });

    return program;
  },

  async update(id, data) {
    const program = await Program.findByPk(id);

    if (!program) {
      return null;
    }

    await program.update(data);
    return program;
  },

  async destroy(id) {
    const program = await Program.findByPk(id);

    if (!program) {
      return null;
    }

    await program.update({ status: 'archived' });
    return program;
  },
};

module.exports = ProgramRepository;
