const { Alert } = require('../models');

class AlertRepository {
  async getUnread(userId) {
    return Alert.findAll({
      where: { userId, isRead: false },
      order: [['createdAt', 'DESC']],
    });
  }

  async markRead(alertId, userId) {
    const [affectedRows] = await Alert.update(
      { isRead: true },
      { where: { id: alertId, userId } }
    );
    return affectedRows;
  }

  async create(data) {
    return Alert.create(data);
  }

  async countUnread(userId) {
    return Alert.count({ where: { userId, isRead: false } });
  }
}

module.exports = new AlertRepository();
