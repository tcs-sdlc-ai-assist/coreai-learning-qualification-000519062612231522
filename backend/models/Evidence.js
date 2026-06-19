const { DataTypes } = require('sequelize');
const { sequelize } = require('../db/database.js');

const Evidence = sequelize.define(
  'Evidence',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    programId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Programs',
        key: 'id',
      },
    },
    employeeRef: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    source: {
      type: DataTypes.STRING(32),
      allowNull: false,
    },
    parsedFields: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {},
    },
    uploadBatchId: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
  },
  {
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['employeeRef', 'programId', 'uploadBatchId'],
      },
    ],
  }
);

module.exports = Evidence;
