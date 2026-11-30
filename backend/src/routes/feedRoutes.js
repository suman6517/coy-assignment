const express = require('express');
const validateRequest = require('../middlewares/validateRequest');
const paginationSchema = require('../validators/paginationValidator');
const FeedController = require('../controllers/FeedController');

const router = express.Router();

router.get('/', validateRequest({ query: paginationSchema }), FeedController.getFeed);

module.exports = router;
