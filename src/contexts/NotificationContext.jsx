import { createContext, useContext, useState, useEffect } from 'react';
import { notificationsAPI } from '../services/api';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export function useNotifications() {
  return useContext(NotificationContext);
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const { currentUser } = useAuth();

  // Load notifications
  useEffect(() => {
    if (currentUser) {
      loadNotifications();
      // Poll for new notifications every 30 seconds
      const interval = setInterval(loadNotifications, 30000);
      return () => clearInterval(interval);
    } else {
      setNotifications([]);
    }
  }, [currentUser]);

  async function loadNotifications() {
    try {
      const response = await notificationsAPI.getAll();
      setNotifications(response.data.notifications);
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  }

  // Add new notification
  async function addNotification(title, message, type = 'info') {
    if (!currentUser) return;

    try {
      const response = await notificationsAPI.create({
        title,
        message,
        type
      });
      
      // Reload notifications to get updated list
      await loadNotifications();
      
      return response.data.notification;
    } catch (error) {
      console.error('Error creating notification:', error);
    }
  }

  // Mark notification as read
  async function markAsRead(notificationId) {
    try {
      await notificationsAPI.markAsRead(notificationId);
      await loadNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }

  // Mark all notifications as read
  async function markAllAsRead() {
    try {
      await notificationsAPI.markAllAsRead();
      await loadNotifications();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }

  // Delete notification
  async function deleteNotification(notificationId) {
    try {
      await notificationsAPI.delete(notificationId);
      await loadNotifications();
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  }

  // Check exam reminders (called from Exames page)
  async function checkExamReminders(exams) {
    const today = new Date();
    const threeDaysFromNow = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);

    for (const exam of exams) {
      const examDate = new Date(exam.data);
      if (examDate <= threeDaysFromNow && examDate >= today && exam.status === 'pendente') {
        await addNotification(
          'Lembrete de Exame',
          `Você tem o exame "${exam.tipo}" agendado para ${exam.data}`,
          'warning'
        );
      }
    }
  }

  const value = {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    checkExamReminders,
    loadNotifications
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}
