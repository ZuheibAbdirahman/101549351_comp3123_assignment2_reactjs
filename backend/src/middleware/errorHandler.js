const multer = require('multer');
const logger = require('../utils/logger');
const { MAX_FILE_SIZE } = require('./upload');

// Centralized JSON error handler. Never sends stack traces to the client.
// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors && Array.isArray(err.errors) ? err.errors : undefined;

  if (err instanceof multer.MulterError) {
    status = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Profile picture is too large. Maximum size is ${Math.round(MAX_FILE_SIZE / 1024 / 1024)} MB.`
        : `Upload error: ${err.message}`;
  } else if (err.name === 'CastError') {
    status = 404;
    message = 'Employee not found';
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {}).filter((k) => k !== 'owner')[0] || 'field';
    message = `A record with this ${field} already exists`;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON body';
  }

  if (status >= 500) {
    logger.error(`${req.method} ${req.originalUrl} -> ${err.stack || err.message}`);
    message = 'Internal server error';
  } else {
    logger.warn(`${req.method} ${req.originalUrl} -> ${status} ${message}`);
  }

  const body = { status: false, message };
  if (errors) body.errors = errors;
  res.status(status).json(body);
};
