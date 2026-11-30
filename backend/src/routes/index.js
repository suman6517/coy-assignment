const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const sequelize = require('../config/database');
const feedRoutes = require('./feedRoutes');
const swipeRoutes = require('./swipeRoutes');
const matchRoutes = require('./matchRoutes');
const UserController = require('../controllers/UserController');

const router = express.Router();

router.get(
  '/health',
  asyncHandler(async (req, res) => {
    try {
      await sequelize.authenticate();
      res.status(200).json({
        success: true,
        data: { status: 'ok', database: 'connected' },
      });
    } catch {
      res.status(503).json({
        success: false,
        data: { status: 'unavailable', database: 'disconnected' },
      });
    }
  }),
);

router.get('/me', UserController.getCurrentUser);
router.use('/feed', feedRoutes);
router.use('/swipe', swipeRoutes);
router.use('/matches', matchRoutes);

module.exports = router;
