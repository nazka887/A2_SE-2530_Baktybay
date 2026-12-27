// Works with any validator that returns { errors, data }.
function validate(validator, options) {
  return (req, res, next) => {
    const { errors, data } = validator(req.body ?? {}, options);
    if (errors.length > 0) {
      res.status(400).json({
        error: { status: 400, message: 'Validation failed', details: errors },
      });
      return;
    }
    req.body = data;
    next();
  };
}

module.exports = validate;
