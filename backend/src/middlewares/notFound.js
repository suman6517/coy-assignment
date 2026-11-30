const AppError = require('../utils/AppError');

module.exports = (req, res, next) => {
  next(AppError.notFound('Endpoint not found'));
};
