const { DataTypes } = require('sequelize');
const { sequelize } = require('../db/database.js');

const ExceptionRecord = sequelize.define(
  'ExceptionRecord',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    evidenceId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Evidence',
        key: 'id',
      },
    },
    confidence: {
      type: DataTypes.STRING(8),
      allowNull: false,
      validate: {
        isIn: [['High', 'Medium', 'Low']],
      },
    },
    state: {
      type: DataTypes.STRING(16),
      allowNull: false,
      defaultValue: 'Pending',
      validate: {
        isIn: [['Pending', 'Approved', 'Overridden', 'Rejected']],
      },
    },
    slaDueAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    justificationText: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    reviewerId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id',
      },
    },
  },
  {
    timestamps: true,
    indexes: [
      {
        fields: ['state', 'slaDueAt'],
      },
    ],
  }
);

module.exports = ExceptionRecord;
