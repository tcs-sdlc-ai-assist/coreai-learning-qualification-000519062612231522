const { DataTypes } = require('sequelize');
const { sequelize } = require('../db/database.js');

const AuditLog = sequelize.define(
  'AuditLog',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
    },
    action: {
      type: DataTypes.STRING(32),
      allowNull: false,
    },
    entity: {
      type: DataTypes.STRING(32),
      allowNull: false,
    },
    entityId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    timestampUtc: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    timestamps: false,
    indexes: [
      {
        fields: ['entity', 'entityId'],
      },
      {
        fields: ['timestampUtc'],
      },
    ],
  }
);

module.exports = AuditLog;
