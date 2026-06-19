const { sequelize } = require('../db/database.js');
const User = require('./User.js');
const Program = require('./Program.js');
const Policy = require('./Policy.js');
const PolicyVersion = require('./PolicyVersion.js');
const Evidence = require('./Evidence.js');
const ExceptionRecord = require('./ExceptionRecord.js');
const AuditLog = require('./AuditLog.js');
const Alert = require('./Alert.js');

Program.hasMany(Policy, { foreignKey: 'programId', as: 'policies' });
Policy.belongsTo(Program, { foreignKey: 'programId', as: 'program' });

Policy.hasMany(PolicyVersion, { foreignKey: 'policyId', as: 'versions' });
PolicyVersion.belongsTo(Policy, { foreignKey: 'policyId', as: 'policy' });

Evidence.belongsTo(Program, { foreignKey: 'programId', as: 'program' });
Program.hasMany(Evidence, { foreignKey: 'programId', as: 'evidence' });

ExceptionRecord.belongsTo(Evidence, { foreignKey: 'evidenceId', as: 'evidence' });
Evidence.hasMany(ExceptionRecord, { foreignKey: 'evidenceId', as: 'exceptions' });

ExceptionRecord.belongsTo(User, { foreignKey: 'reviewerId', as: 'reviewer' });

AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(AuditLog, { foreignKey: 'userId', as: 'auditLogs' });

Alert.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Alert, { foreignKey: 'userId', as: 'alerts' });

module.exports = { sequelize, User, Program, Policy, PolicyVersion, Evidence, ExceptionRecord, AuditLog, Alert };
