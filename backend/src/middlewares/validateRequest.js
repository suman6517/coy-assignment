const AppError = require('../utils/AppError');

/**
 * Validates selected request locations and stores converted values on
 * `req.validated`, leaving Express' own request objects untouched.
 */
function validateRequest(schemas) {
  return (req, res, next) => {
    req.validated = {};

    for (const [location, schema] of Object.entries(schemas)) {
      const { error, value } = schema.validate(req[location] ?? {}, {
        abortEarly: false,
        convert: true,
      });

      if (error) {
        const details = error.details.map((detail) => ({
          path: detail.path,
          message: detail.message,
        }));
        return next(AppError.badRequest('Invalid request', details));
      }

      req.validated[location] = value;
    }

    return next();
  };
}

module.exports = validateRequest;
