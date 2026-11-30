const Joi = require('joi');

const selectDemoUserSchema = Joi.object({
  userId: Joi.number().integer().positive().strict().required(),
})
  .required()
  .unknown(false);

module.exports = { selectDemoUserSchema };
