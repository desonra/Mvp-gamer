const { Notification } = require('../models');

// Get all notifications for user
exports.getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });

    res.json({ notifications });
  } catch (error) {
    next(error);
  }
};

// Get unread notifications count
exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.count({
      where: {
        userId: req.user.id,
        read: false
      }
    });

    res.json({ count });
  } catch (error) {
    next(error);
  }
};

// Create notification
exports.createNotification = async (req, res, next) => {
  try {
    const { title, message, type } = req.body;

    const notification = await Notification.create({
      userId: req.user.id,
      title,
      message,
      type: type || 'info',
      read: false
    });

    res.status(201).json({
      message: 'Notificação criada com sucesso',
      notification
    });
  } catch (error) {
    next(error);
  }
};

// Mark notification as read
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notificação não encontrada' });
    }

    await notification.update({ read: true });

    res.json({
      message: 'Notificação marcada como lida',
      notification
    });
  } catch (error) {
    next(error);
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.update(
      { read: true },
      {
        where: {
          userId: req.user.id,
          read: false
        }
      }
    );

    res.json({
      message: 'Todas as notificações foram marcadas como lidas'
    });
  } catch (error) {
    next(error);
  }
};

// Delete notification
exports.deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notificação não encontrada' });
    }

    await notification.destroy();

    res.json({
      message: 'Notificação excluída com sucesso'
    });
  } catch (error) {
    next(error);
  }
};

