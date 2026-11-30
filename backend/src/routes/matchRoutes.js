const express = require('express');
const validateRequest = require('../middlewares/validateRequest');
const paginationSchema = require('../validators/paginationValidator');
const MatchController = require('../controllers/MatchController');

const router = express.Router();

router.get('/', validateRequest({ query: paginationSchema }), MatchController.getMatches);

module.exports = router;
