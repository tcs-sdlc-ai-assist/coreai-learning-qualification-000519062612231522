const { DataTypes } = require('sequelize');
const { sequelize } = require('../db/database.js');

const Program = sequelize.define(
  'Program',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      unique: true,
      allowNull: false,
    },
    targetAudience: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    dueDateLogic: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'active',
      validate: {
        isIn: [['active', 'inactive', 'archived']],
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = Program;
