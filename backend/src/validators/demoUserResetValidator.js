const Joi = require('joi');

const resetDemoDataSchema = Joi.object({
  confirm: Joi.boolean().valid(true).strict().required(),
})
  .required()
  .unknown(false);

module.exports = { resetDemoDataSchema };
