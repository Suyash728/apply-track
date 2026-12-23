class HttpError extends Error {
  constructor(status, message, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message, errors: error.errors });
  }

  if (error.name === 'ValidationError') {
    const errors = Object.fromEntries(
      Object.entries(error.errors).map(([field, issue]) => [field, issue.message]),
    );
    return res.status(400).json({ message: 'Check the application fields.', errors });
  }

  if (error.name === 'CastError') {
    if (error.path === '_id') {
      return res.status(400).json({ message: 'Invalid application ID.', errors: {} });
    }
    return res.status(400).json({
      message: 'Check the application fields.',
      errors: { [error.path]: error.message },
    });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Send valid JSON.', errors: {} });
  }

  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: 'The request could not be processed.', errors: {} });
  }

  console.error('Request failed (%s %s): %s', req.method, req.path, error.name);
  return res.status(500).json({ message: 'Something went wrong on the server.', errors: {} });
}

module.exports = { HttpError, errorHandler };
