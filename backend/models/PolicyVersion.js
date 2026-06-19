const { DataTypes } = require('sequelize');
const { sequelize } = require('../db/database.js');

const PolicyVersion = sequelize.define(
  'PolicyVersion',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    policyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Policies',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    versionNo: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    snapshot: {
      type: DataTypes.JSON,
      allowNull: false,
    },
  },
  {
    timestamps: true,
    updatedAt: false,
  }
);

module.exports = PolicyVersion;
