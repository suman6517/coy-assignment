const AppError = require('../utils/AppError');

function errorHandler(error, req, res, next) {
  let statusCode = 500;
  let message = 'Unexpected server error';
  let details;

  if (error instanceof AppError) 
    {
    statusCode = error.statusCode;
    message = error.message;
    details = error.details;
  } 
  else if (error?.name === 'SequelizeValidationError') 
    {
    statusCode = 400;
    message = 'Invalid data';
    details = error.errors.map((item) => ({ path: [item.path], message: item.message }));
  } 
  else if (error?.name === 'SequelizeUniqueConstraintError') 
    {
    statusCode = 409;
    message = 'Duplicate or conflicting request';
  } 
  else if (error?.name === 'SequelizeForeignKeyConstraintError') 
    {
    statusCode = 400;
    message = 'Referenced resource does not exist';
  } 
  else if (error?.type === 'entity.parse.failed') 
  {
    statusCode = 400;
    message = 'Invalid JSON body';
  } 
  else if (error?.type === 'entity.too.large') 
  {
    statusCode = 413;
    message = 'Request body is too large';
  }

  if (statusCode >= 500) 
  {
    console.error('[backend error]', error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
}

module.exports = errorHandler;
