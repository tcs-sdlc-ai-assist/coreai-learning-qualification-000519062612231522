const exceptionRepository = require('../repositories/ExceptionRepository');
const auditLogService = require('./AuditLogService');

const VALID_DECISIONS = ['Approved', 'Overridden', 'Rejected'];

class ExceptionService {
  async listExceptions(filters = {}) {
    const exceptions = await exceptionRepository.findAll(filters);

    return exceptions.map((record) => {
      const plain = record.toJSON ? record.toJSON() : { ...record };
      const now = Date.now();
      const dueAt = plain.slaDueAt ? new Date(plain.slaDueAt).getTime() : null;
      plain.slaRemaining = dueAt !== null ? dueAt - now : null;
      return plain;
    });
  }

  async processDecision(id, decision, justificationText, reviewerId) {
    if (!VALID_DECISIONS.includes(decision)) {
      const error = new Error(
        `Invalid decision. Must be one of: ${VALID_DECISIONS.join(', ')}`
      );
      error.statusCode = 400;
      throw error;
    }

    if (decision === 'Overridden' && !justificationText) {
      const error = new Error('Justification required for override');
      error.statusCode = 400;
      throw error;
    }

    const exception = await exceptionRepository.findById(id);

    if (!exception) {
      const error = new Error('Exception not found');
      error.statusCode = 404;
      throw error;
    }

    if (exception.state !== 'Pending') {
      const error = new Error('Exception is not in Pending state');
      error.statusCode = 400;
      throw error;
    }

    const updateData = {
      state: decision,
      reviewerId,
    };

    if (decision === 'Overridden') {
      updateData.justificationText = justificationText;
    }

    await exceptionRepository.updateState(id, updateData);

    await auditLogService.appendLog(reviewerId, decision, 'ExceptionRecord', id);

    const updated = await exceptionRepository.findById(id);
    return updated;
  }
}

module.exports = new ExceptionService();
