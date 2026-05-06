const mongoose = require("mongoose");

const accountSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      unique: true
    },
    accountNumber: {
      type: String,
      required: true,
      unique: true,
      minlength: 10,
      maxlength: 10
    },
    balance: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },
    status: {
      type: String,
      enum: ["ACTIVE", "FROZEN", "CLOSED"],
      default: "ACTIVE"
    },
    provider: {
      type: String,
      default: "LOCAL"
    },
    providerResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
      select: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Account", accountSchema);
