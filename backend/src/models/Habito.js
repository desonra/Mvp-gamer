const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Habito = sequelize.define('Habito', {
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
  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  categoria: {
    type: DataTypes.STRING,
    allowNull: false
  },
  frequencia: {
    type: DataTypes.STRING,
    allowNull: false
  },
  progresso: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  meta: {
    type: DataTypes.INTEGER,
    defaultValue: 30
  },
  ativo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  diasConcluidos: {
    type: DataTypes.ARRAY(DataTypes.DATEONLY),
    defaultValue: []
  },
  // Campos específicos de bem-estar
  data: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  horasSono: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  qualidadeSono: {
    type: DataTypes.STRING,
    allowNull: true
  },
  aguaBebida: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  refeicoesBalanceadas: {
    type: DataTypes.BOOLEAN,
    allowNull: true
  },
  estressLevel: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  humorGeral: {
    type: DataTypes.STRING,
    allowNull: true
  },
  observacoes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'habitos',
  timestamps: true
});

module.exports = Habito;

