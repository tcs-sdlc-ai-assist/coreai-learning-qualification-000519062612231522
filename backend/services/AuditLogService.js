const auditLogRepository = require('../repositories/AuditLogRepository');

class AuditLogService {
  async appendLog(userId, action, entity, entityId) {
    return auditLogRepository.appendLog({
      userId,
      action,
      entity,
      entityId,
      timestampUtc: new Date(),
    });
  }

  async getLogs(filters = {}, limit = 50, offset = 0) {
    return auditLogRepository.getLogs(filters, limit, offset);
  }
}

module.exports = new AuditLogService();
