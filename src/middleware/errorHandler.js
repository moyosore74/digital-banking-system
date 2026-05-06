const logger = require("../config/logger");
const { failureResponse } = require("../utils/response");

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    logger.error("Unhandled request error", {
      message: err.message,
      stack: err.stack,
      path: req.originalUrl,
      method: req.method
    });
  }

  if (err.name === "ValidationError") {
    return failureResponse(res, "Validation failed", 400, err.errors);
  }

  if (err.code === 11000) {
    return failureResponse(res, "Duplicate resource", 409, err.keyValue);
  }

  return failureResponse(
    res,
    statusCode === 500 ? "Internal server error" : err.message,
    statusCode,
    err.details || null
  );
};

module.exports = errorHandler;
