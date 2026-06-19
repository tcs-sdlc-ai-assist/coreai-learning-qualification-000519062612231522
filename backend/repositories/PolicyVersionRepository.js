const { PolicyVersion } = require('../models');

class PolicyVersionRepository {
  async appendVersion(policyId, versionNo, snapshot) {
    return PolicyVersion.create({ policyId, versionNo, snapshot });
  }

  async getVersionsByPolicyId(policyId) {
    return PolicyVersion.findAll({
      where: { policyId },
      order: [['versionNo', 'DESC']],
    });
  }

  async getLatestVersion(policyId) {
    return PolicyVersion.findOne({
      where: { policyId },
      order: [['versionNo', 'DESC']],
    });
  }
}

module.exports = new PolicyVersionRepository();
