const logger = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log to console for dev
  logger.error(err);

  // Prisma errors
  if (err.code === "P2002") {
    const message = "Duplicate field value entered";
    error = { message, statusCode: 400 };
  }

  if (err.code === "P2025") {
    const message = "Resource not found";
    error = { message, statusCode: 404 };
  }

  // Validation errors
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((val) => val.message);
    error = { message, statusCode: 400 };
  }

  // Custom application errors
  if (err.message === "Job not found") {
    error = { message: err.message, statusCode: 404 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || "Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
