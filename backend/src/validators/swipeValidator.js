const Joi = require('joi');

const swipeSchema = Joi.object({
  targetUserId: Joi.number().integer().positive().required(),
  action: Joi.string().valid('LIKE', 'PASS').required(),
})
  .required()
  .unknown(false);

module.exports = swipeSchema;
