function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const status =
    error.name === 'ValidationError' || error.name === 'CastError'
      ? 400
      : error.code === 11000
        ? 409
        : Number.isInteger(error.status) && error.status >= 400 && error.status < 600
          ? error.status
        : Number.isInteger(error.statusCode) && error.statusCode >= 400 && error.statusCode < 600
          ? error.statusCode
          : 500;

  const message =
    status === 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : error.message || 'Internal server error';

  if (status === 500) console.error(error);
  return res.status(status).json({ success: false, message });
}

module.exports = errorHandler;
