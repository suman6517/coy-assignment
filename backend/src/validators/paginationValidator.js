const Joi = require('joi');
const environment = require('../config/environment');

const paginationSchema = Joi.object({
  limit: Joi.number()
    .integer()
    .min(1)
    .max(environment.feed.maxLimit)
    .default(environment.feed.defaultLimit),
  offset: Joi.number().integer().min(0).default(0),
}).unknown(false);

module.exports = paginationSchema;
