const { validationResult } = require("express-validator");
const HttpError = require("../utils/HttpError");

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return next(new HttpError(400, errors.array().map((e) => e.msg).join(", ")));
  }

  next();
};

module.exports = validate;
