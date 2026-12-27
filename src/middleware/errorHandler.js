const CLIENT_ERRORS = {
  'entity.parse.failed': { status: 400, message: 'Invalid JSON in request body' },
  'entity.too.large': { status: 413, message: 'Request body is too large' },
};

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }
  const clientError = CLIENT_ERRORS[err.type];
  if (clientError) {
    res.status(clientError.status).json({ error: clientError });
    return;
  }
  console.error(`[${req.id}]`, err);
  res.status(500).json({
    error: { status: 500, message: 'Internal server error', requestId: req.id },
  });
}

module.exports = errorHandler;
