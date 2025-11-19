const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Exercicio = sequelize.define('Exercicio', {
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
  duracao: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Duration in minutes'
  },
  intensidade: {
    type: DataTypes.ENUM('leve', 'moderada', 'intensa'),
    allowNull: false
  },
  calorias: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  data: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  observacoes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'exercicios',
  timestamps: true
});

module.exports = Exercicio;

