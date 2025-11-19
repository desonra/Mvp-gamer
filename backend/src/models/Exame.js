const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Exame = sequelize.define('Exame', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  tipo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  data: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  local: {
    type: DataTypes.STRING,
    allowNull: true
  },
  medico: {
    type: DataTypes.STRING,
    allowNull: true
  },
  observacoes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('pendente', 'realizado', 'cancelado'),
    defaultValue: 'pendente'
  }
}, {
  tableName: 'exames',
  timestamps: true
});

module.exports = Exame;

