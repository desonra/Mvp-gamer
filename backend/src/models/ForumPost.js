const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ForumPost = sequelize.define('ForumPost', {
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
  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  conteudo: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  categoria: {
    type: DataTypes.ENUM('geral', 'saude-mental', 'exercicios', 'nutricao', 'relacionamentos'),
    defaultValue: 'geral'
  },
  anonimo: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  autorNome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  likes: {
    type: DataTypes.ARRAY(DataTypes.UUID),
    defaultValue: []
  },
  respostas: {
    type: DataTypes.JSONB,
    defaultValue: []
  }
}, {
  tableName: 'forum_posts',
  timestamps: true
});

module.exports = ForumPost;

