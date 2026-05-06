const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    reference: {
      type: String,
      required: true,
      unique: true
    },
    senderAccount: {
      type: String,
      required: true
    },
    recipientAccount: {
      type: String,
      required: true
    },
    recipientBankCode: {
      type: String,
      default: null
    },
    amount: {
      type: Number,
      required: true,
      min: 1
    },
    type: {
      type: String,
      enum: ["INTRABANK", "INTERBANK", "ACCOUNT_FUNDING"],
      required: true
    },
    status: {
      type: String,
      enum: ["PENDING", "SUCCESS", "FAILED"],
      default: "PENDING"
    },
    description: {
      type: String,
      trim: true,
      maxlength: 250
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true
    },
    participantCustomerIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Customer",
      required: true,
      default: []
    }
  },
  {
    timestamps: true
  }
);

transactionSchema.index({ customerId: 1, createdAt: -1 });
transactionSchema.index({ participantCustomerIds: 1, createdAt: -1 });
transactionSchema.index({ senderAccount: 1, recipientAccount: 1 });

module.exports = mongoose.model("Transaction", transactionSchema);
