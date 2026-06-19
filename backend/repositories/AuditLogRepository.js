const { AuditLog, User } = require('../models');

class AuditLogRepository {
  async appendLog(data) {
    return AuditLog.create(data);
  }

  async getLogs(filters = {}, limit = 50, offset = 0) {
    return AuditLog.findAndCountAll({
      where: filters,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'username'],
        },
      ],
      order: [['timestampUtc', 'DESC']],
      limit,
      offset,
    });
  }
}

module.exports = new AuditLogRepository();
