function rejectUnknownFields(allowedFields) {
  const allowed = new Set(allowedFields);

  return (req, res, next) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: [{ field: 'body', message: 'Body must be an object' }]
      });
    }

    const errors = Object.keys(req.body)
      .filter((field) => !allowed.has(field))
      .map((field) => ({ field, message: `${field} cannot be changed here` }));

    if (errors.length) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }
    return next();
  };
}

module.exports = { rejectUnknownFields };
