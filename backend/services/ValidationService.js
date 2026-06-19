const { Evidence, ExceptionRecord, Policy, sequelize } = require('../models');

const ValidationService = {
  async validateBatch(uploadBatchId) {
    const evidenceRecords = await Evidence.findAll({
      where: { uploadBatchId },
    });

    if (evidenceRecords.length === 0) {
      return { total: 0, passed: 0, exceptions: 0, results: [] };
    }

    const results = [];
    let highCount = 0;
    let exceptionCount = 0;

    await sequelize.transaction(async (t) => {
      for (const evidence of evidenceRecords) {
        let confidence;

        const policy = await Policy.findOne({
          where: { programId: evidence.programId },
          transaction: t,
        });

        if (!policy) {
          confidence = 'Low';
        } else {
          confidence = scoreEvidence(evidence.parsedFields, policy.rules);
        }

        const passed = confidence === 'High';

        if (confidence === 'Medium' || confidence === 'Low') {
          await ExceptionRecord.create(
            {
              evidenceId: evidence.id,
              confidence,
              state: 'Pending',
              slaDueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
            { transaction: t }
          );
          exceptionCount++;
        } else {
          highCount++;
        }

        results.push({
          evidenceId: evidence.id,
          confidence,
          passed,
        });
      }
    });

    return {
      total: evidenceRecords.length,
      passed: highCount,
      exceptions: exceptionCount,
      results,
    };
  },
};

function scoreEvidence(parsedFields, rules) {
  const fields = parsedFields || {};
  const ruleEntries = rules || {};
  const ruleKeys = Object.keys(ruleEntries);

  if (ruleKeys.length === 0) {
    return 'Low';
  }

  let matchCount = 0;

  for (const key of ruleKeys) {
    const expected = ruleEntries[key];
    const actual = fields[key];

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

  if (ratio >= 1) {
    return 'High';
  }
  if (ratio > 0) {
    return 'Medium';
  }
  return 'Low';
}

module.exports = ValidationService;
