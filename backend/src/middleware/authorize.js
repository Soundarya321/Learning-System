const HttpError = require("../utils/HttpError");

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new HttpError(403, "Forbidden: insufficient permissions"));
  }

  next();
};

module.exports = authorize;
