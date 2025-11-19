const User = require('./User');
const Exame = require('./Exame');
const Exercicio = require('./Exercicio');
const Habito = require('./Habito');
const ForumPost = require('./ForumPost');
const Notification = require('./Notification');

// Define associations
User.hasMany(Exame, { foreignKey: 'userId', onDelete: 'CASCADE' });
Exame.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Exercicio, { foreignKey: 'userId', onDelete: 'CASCADE' });
Exercicio.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Habito, { foreignKey: 'userId', onDelete: 'CASCADE' });
Habito.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(ForumPost, { foreignKey: 'userId', onDelete: 'CASCADE' });
ForumPost.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Notification, { foreignKey: 'userId', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
  User,
  Exame,
  Exercicio,
  Habito,
  ForumPost,
  Notification
};

