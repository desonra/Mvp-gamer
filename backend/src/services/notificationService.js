const { Notification, Exame } = require('../models');
const { Op } = require('sequelize');

class NotificationService {
  // Check for upcoming exams and create notifications
  async checkUpcomingExams() {
    try {
      const today = new Date();
      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(today.getDate() + 3);

      // Find upcoming exams
      const upcomingExams = await Exame.findAll({
        where: {
          status: 'pendente',
          data: {
            [Op.between]: [today, threeDaysFromNow]
          }
        }
      });

      // Create notifications for each exam
      for (const exame of upcomingExams) {
        // Check if notification already exists
        const existingNotification = await Notification.findOne({
          where: {
            userId: exame.userId,
            title: 'Lembrete de Exame',
            message: {
              [Op.like]: `%${exame.tipo}%`
            },
            createdAt: {
              [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
            }
          }
        });

        if (!existingNotification) {
          await Notification.create({
            userId: exame.userId,
            title: 'Lembrete de Exame',
            message: `Você tem o exame "${exame.tipo}" agendado para ${exame.data}`,
            type: 'warning',
            read: false
          });
        }
      }

      console.log(`✅ Checked ${upcomingExams.length} upcoming exams`);
    } catch (error) {
      console.error('Error checking upcoming exams:', error);
    }
  }

  // Send notification to user
  async sendNotification(userId, title, message, type = 'info') {
    try {
      const notification = await Notification.create({
        userId,
        title,
        message,
        type,
        read: false
      });

      return notification;
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  }

  // Get user notifications
  async getUserNotifications(userId, limit = 50) {
    try {
      const notifications = await Notification.findAll({
        where: { userId },
        order: [['createdAt', 'DESC']],
        limit
      });

      return notifications;
    } catch (error) {
      console.error('Error getting user notifications:', error);
      throw error;
    }
  }

  // Mark notification as read
  async markAsRead(notificationId, userId) {
    try {
      const notification = await Notification.findOne({
        where: {
          id: notificationId,
          userId
        }
      });

      if (notification) {
        await notification.update({ read: true });
        return notification;
      }

      return null;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }
}

module.exports = new NotificationService();

