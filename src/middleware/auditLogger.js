const AuditLog = require("../models/AuditLog");
const logger = require("../config/logger");

const auditLogger = (req, res, next) => {
  res.on("finish", async () => {
    if (req.path === "/health") return;

    try {
      await AuditLog.create({
        customerId: req.user?._id || null,
        method: req.method,
        path: req.originalUrl,
        ip: req.ip,
        userAgent: req.get("user-agent"),
        statusCode: res.statusCode
      });
    } catch (error) {
      logger.warn("Audit log write failed", { message: error.message });
    }
  });

  next();
};

module.exports = auditLogger;
