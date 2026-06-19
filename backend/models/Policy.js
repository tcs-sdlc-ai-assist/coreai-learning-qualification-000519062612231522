const { DataTypes } = require('sequelize');
const { sequelize } = require('../db/database.js');

const Policy = sequelize.define(
  'Policy',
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
      onDelete: 'CASCADE',
    },
    minimumScore: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },
    retakeLogic: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    exemptions: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    currentVersion: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    rules: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: {},
    },
  },
  {
    timestamps: true,
  }
);

module.exports = Policy;
