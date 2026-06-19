const { ExceptionRecord, Evidence, User } = require('../models');

class ExceptionRepository {
  async findAll(filters = {}) {
    const where = {};

    if (filters.state) {
      where.state = filters.state;
    }

    return ExceptionRecord.findAll({
      where,
      include: [
        { model: Evidence, as: 'evidence' },
        { model: User, as: 'reviewer' },
      ],
      order: [['slaDueAt', 'ASC']],
    });
  }

  async findById(id) {
    return ExceptionRecord.findByPk(id, {
      include: [
        { model: Evidence, as: 'evidence' },
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'email', 'username', 'role'],
        },
      ],
    });
  }

  async updateState(id, data) {
    return ExceptionRecord.update(data, { where: { id } });
  }
}

module.exports = new ExceptionRepository();
