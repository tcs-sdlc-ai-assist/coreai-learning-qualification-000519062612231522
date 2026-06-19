const analyticsRepository = require('../repositories/AnalyticsRepository');

const cache = new Map();

const CACHE_TTL_MS = 60000;

class AnalyticsService {
  async getComplianceStats(role) {
    const key = 'compliance';
    const cached = cache.get(key);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }

    const data = await analyticsRepository.getComplianceStats();
    cache.set(key, { data, timestamp: Date.now() });
    return data;
  }

  async getExceptionPatterns(role) {
    const key = 'exceptionPatterns';
    const cached = cache.get(key);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }

    const data = await analyticsRepository.getExceptionPatterns();
    cache.set(key, { data, timestamp: Date.now() });
    return data;
  }
}

module.exports = new AnalyticsService();
