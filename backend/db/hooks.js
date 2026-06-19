const { Program, Policy, Evidence, ExceptionRecord, AuditLog } = require('../models');
const AuditLogService = require('../services/AuditLogService');

/**
 * Registers afterCreate, afterUpdate, and afterDestroy audit-log hooks
 * on every auditable model. AuditLog itself is excluded to prevent
 * infinite recursion.
 *
 * Routes must pass { userId: req.user.id } (or { context: { userId } })
 * in Sequelize query options for audit entries to be recorded.
 */
function registerAuditHooks() {
  const auditedModels = [
    { model: Program, name: 'Program' },
    { model: Policy, name: 'Policy' },
    { model: Evidence, name: 'Evidence' },
    { model: ExceptionRecord, name: 'ExceptionRecord' },
  ];

  for (const { model, name } of auditedModels) {
    model.addHook('afterCreate', `auditCreate${name}`, async (instance, options) => {
      const userId = options.userId || (options.context && options.context.userId) || null;
      if (!userId) return;
      try {
        await AuditLogService.appendLog(userId, 'CREATE', name, instance.id);
      } catch (err) {
        console.error(`[AuditHook] Failed to log CREATE for ${name}#${instance.id}:`, err);
      }
    });

    model.addHook('afterUpdate', `auditUpdate${name}`, async (instance, options) => {
      const userId = options.userId || (options.context && options.context.userId) || null;
      if (!userId) return;
      try {
        await AuditLogService.appendLog(userId, 'UPDATE', name, instance.id);
      } catch (err) {
        console.error(`[AuditHook] Failed to log UPDATE for ${name}#${instance.id}:`, err);
      }
    });

    model.addHook('afterDestroy', `auditDestroy${name}`, async (instance, options) => {
      const userId = options.userId || (options.context && options.context.userId) || null;
      if (!userId) return;
      try {
        await AuditLogService.appendLog(userId, 'DELETE', name, instance.id);
      } catch (err) {
        console.error(`[AuditHook] Failed to log DELETE for ${name}#${instance.id}:`, err);
      }
    });
  }
}

module.exports = { registerAuditHooks };
