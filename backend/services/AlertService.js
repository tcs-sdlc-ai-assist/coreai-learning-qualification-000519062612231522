const alertRepository = require('../repositories/AlertRepository');

class AlertService {
  async getUnreadAlerts(userId) {
    return alertRepository.getUnread(userId);
  }

  async markAlertRead(alertId, userId) {
    const affectedRows = await alertRepository.markRead(alertId, userId);
    if (affectedRows === 0) {
      const error = new Error('Alert not found');
      error.status = 404;
      throw error;
    }
    return affectedRows;
  }

  async createAlert(userId, message) {
    return alertRepository.create({ userId, message });
  }
}

module.exports = new AlertService();
