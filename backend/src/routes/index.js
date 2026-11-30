const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const sequelize = require('../config/database');
const environment = require('../config/environment');
const feedRoutes = require('./feedRoutes');
const swipeRoutes = require('./swipeRoutes');
const matchRoutes = require('./matchRoutes');
const UserController = require('../controllers/UserController');
const DemoUserController = require('../controllers/DemoUserController');
const { resolveCurrentUser } = require('../middlewares/resolveCurrentUser');
const validateRequest = require('../middlewares/validateRequest');
const { selectDemoUserSchema } = require('../validators/demoUserValidator');
const { resetDemoDataSchema } = require('../validators/demoUserResetValidator');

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

// Development/test-only demo user switching. Not registered in production.
if (!environment.isProduction) {
  router.get('/demo-users', DemoUserController.listDemoUsers);
  router.post(
    '/demo-users/select',
    validateRequest({ body: selectDemoUserSchema }),
    DemoUserController.selectDemoUser,
  );
  router.post(
    '/demo-users/reset',
    resolveCurrentUser,
    validateRequest({ body: resetDemoDataSchema }),
    DemoUserController.resetDemoData,
  );
}

router.get('/me', resolveCurrentUser, UserController.getCurrentUser);
router.use('/feed', resolveCurrentUser, feedRoutes);
router.use('/swipe', resolveCurrentUser, swipeRoutes);
router.use('/matches', resolveCurrentUser, matchRoutes);

module.exports = router;
