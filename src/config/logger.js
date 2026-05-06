const path = require("path");
const winston = require("winston");

const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: logFormat,
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({
      filename: path.join(process.cwd(), "logs", "error.log"),
      level: "error"
    }),
    new winston.transports.File({
      filename: path.join(process.cwd(), "logs", "combined.log")
    })
  ],
  exceptionHandlers: [
    new winston.transports.File({
      filename: path.join(process.cwd(), "logs", "exceptions.log")
    })
  ]
});

module.exports = logger;
