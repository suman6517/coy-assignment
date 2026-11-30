const express = require('express');
const rateLimit = require('express-rate-limit');
const environment = require('../config/environment');
const validateRequest = require('../middlewares/validateRequest');
const swipeSchema = require('../validators/swipeValidator');
const SwipeController = require('../controllers/SwipeController');

const router = express.Router();

const swipeLimiter = rateLimit({
  windowMs: environment.swipeRateLimit.windowMs,
  limit: environment.swipeRateLimit.limit,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler(req, res) {
    res.status(429).json({
      success: false,
      message: 'Too many swipe requests. Please try again later.',
    });
  },
});

router.post('/', swipeLimiter, validateRequest({ body: swipeSchema }), SwipeController.createSwipe);

module.exports = router;
