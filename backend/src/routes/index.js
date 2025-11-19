const express = require('express');
const router = express.Router();

// Import routes
const authRoutes = require('./auth');
const userRoutes = require('./users');
const exameRoutes = require('./exames');
const exercicioRoutes = require('./exercicios');
const habitoRoutes = require('./habitos');
const forumRoutes = require('./forum');
const notificationRoutes = require('./notifications');

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/exames', exameRoutes);
router.use('/exercicios', exercicioRoutes);
router.use('/habitos', habitoRoutes);
router.use('/forum', forumRoutes);
router.use('/notifications', notificationRoutes);

module.exports = router;

