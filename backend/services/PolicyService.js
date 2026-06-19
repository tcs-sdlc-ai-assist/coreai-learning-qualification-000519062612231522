const policyRepository = require('../repositories/PolicyRepository');
const policyVersionRepository = require('../repositories/PolicyVersionRepository');
const { sequelize } = require('../models');

class PolicyService {
  async createPolicy(data) {
    return sequelize.transaction(async (t) => {
      const policy = await policyRepository.create(data, { transaction: t });

      const snapshot = {
        programId: policy.programId,
        minimumScore: policy.minimumScore,
        retakeLogic: policy.retakeLogic,
        exemptions: policy.exemptions,
        rules: policy.rules,
      };

      await policyVersionRepository.appendVersion(policy.id, 1, snapshot, {
        transaction: t,
      });

      return policy;
    });
  }

  async updatePolicy(id, data) {
    return sequelize.transaction(async (t) => {
      const policy = await policyRepository.findById(id);
      if (!policy) {
        const error = new Error('Policy not found');
        error.status = 404;
        throw error;
      }

      const newVersionNo = policy.currentVersion + 1;

      const snapshot = {
        programId: policy.programId,
        minimumScore: policy.minimumScore,
        retakeLogic: policy.retakeLogic,
        exemptions: policy.exemptions,
        rules: policy.rules,
        ...data,
      };

      await policyVersionRepository.appendVersion(
        policy.id,
        newVersionNo,
        snapshot,
        { transaction: t }
      );

      await policyRepository.update(
        id,
        { ...data, currentVersion: newVersionNo },
        { transaction: t }
      );

      return policyRepository.findById(id);
    });
  }

  async getPolicy(id) {
    const policy = await policyRepository.findById(id);
    if (!policy) {
      const error = new Error('Policy not found');
      error.status = 404;
      throw error;
    }
    return policy;
  }

  async listPolicies(filters = {}) {
    return policyRepository.findAll(filters);
  }

  async deletePolicy(id) {
    const deleted = await policyRepository.destroy(id);
    if (!deleted) {
      const error = new Error('Policy not found');
      error.status = 404;
      throw error;
    }
    return deleted;
  }

  async getPolicyVersions(id) {
    return policyVersionRepository.getVersionsByPolicyId(id);
  }

  validateEvidence(evidence, policy) {
    const parsedFields = evidence.parsedFields || {};
    const rules = policy.rules || {};
    const ruleKeys = Object.keys(rules);

    if (ruleKeys.length === 0) {
      return { confidence: 'Low', passed: false };
    }

    let matchCount = 0;

    for (const key of ruleKeys) {
      const expected = rules[key];
      const actual = parsedFields[key];

      if (actual !== undefined && actual !== null) {
        if (typeof expected === 'object' && expected !== null) {
          if (expected.min !== undefined && Number(actual) >= Number(expected.min)) {
            matchCount++;
          } else if (expected.value !== undefined && String(actual) === String(expected.value)) {
            matchCount++;
          } else if (expected.min === undefined && expected.value === undefined) {
            matchCount++;
          }
        } else if (String(actual) === String(expected)) {
          matchCount++;
        }
      }
    }

    const ratio = matchCount / ruleKeys.length;

    if (ratio >= 0.8) {
      return { confidence: 'High', passed: true };
    }
    if (ratio >= 0.5) {
      return { confidence: 'Medium', passed: true };
    }
    return { confidence: 'Low', passed: false };
  }
}

module.exports = new PolicyService();
