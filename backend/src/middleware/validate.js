const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');
const { removeFile } = require('./upload');

// Runs after express-validator chains. Returns 400 with field errors.
module.exports = function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  // Do not keep an uploaded file if the rest of the form is invalid
  if (req.file) removeFile(`/uploads/${req.file.filename}`);

  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  return next(new AppError(400, 'Validation failed', errors));
};
