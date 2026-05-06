const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null
    },
    method: {
      type: String,
      required: true
    },
    path: {
      type: String,
      required: true
    },
    ip: {
      type: String
    },
    userAgent: {
      type: String
    },
    statusCode: {
      type: Number
    }
  },
  {
    timestamps: true
  }
);

auditLogSchema.index({ customerId: 1, createdAt: -1 });
auditLogSchema.index({ path: 1, createdAt: -1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);
