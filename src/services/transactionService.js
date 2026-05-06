const mongoose = require("mongoose");
const Account = require("../models/Account");
const Transaction = require("../models/Transaction");
const ApiError = require("../utils/ApiError");
const { generateTransactionReference } = require("../utils/generators");
const nibssService = require("./nibssService");

const ensurePositiveAmount = (amount) => {
  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    throw new ApiError(400, "Amount must be greater than zero");
  }
};

const performIntrabankTransfer = async ({ customerId, senderAccount, recipientAccount, amount, description }) => {
  ensurePositiveAmount(amount);
  const session = await mongoose.startSession();

  try {
    let transaction;

    await session.withTransaction(async () => {
      const sender = await Account.findOne({ accountNumber: senderAccount, customerId, status: "ACTIVE" }).session(session);
      if (!sender) {
        throw new ApiError(404, "Sender account not found for authenticated customer");
      }

      if (sender.accountNumber === recipientAccount) {
        throw new ApiError(400, "Sender and recipient accounts must be different");
      }

      const recipient = await Account.findOne({ accountNumber: recipientAccount, status: "ACTIVE" }).session(session);
      if (!recipient) {
        throw new ApiError(404, "Recipient account not found");
      }

      if (sender.balance < Number(amount)) {
        throw new ApiError(400, "Insufficient balance");
      }

      const debitResult = await Account.updateOne(
        { _id: sender._id, balance: { $gte: Number(amount) } },
        { $inc: { balance: -Number(amount) } },
        { session }
      );

      if (debitResult.modifiedCount !== 1) {
        throw new ApiError(400, "Insufficient balance");
      }

      await Account.updateOne({ _id: recipient._id }, { $inc: { balance: Number(amount) } }, { session });

      [transaction] = await Transaction.create(
        [
          {
            reference: generateTransactionReference(),
            senderAccount,
            recipientAccount,
            amount: Number(amount),
            type: "INTRABANK",
            status: "SUCCESS",
            description,
            customerId,
            participantCustomerIds: [sender.customerId, recipient.customerId]
          }
        ],
        { session }
      );
    });

    return transaction;
  } finally {
    await session.endSession();
  }
};

const performInterbankTransfer = async ({ customerId, senderAccount, recipientAccount, recipientBankCode, amount, description }) => {
  ensurePositiveAmount(amount);
  const session = await mongoose.startSession();

  try {
    let transaction;

    await session.withTransaction(async () => {
      const sender = await Account.findOne({ accountNumber: senderAccount, customerId, status: "ACTIVE" }).session(session);
      if (!sender) {
        throw new ApiError(404, "Sender account not found for authenticated customer");
      }

      if (sender.balance < Number(amount)) {
        throw new ApiError(400, "Insufficient balance");
      }

      const reference = generateTransactionReference();
      const providerResult = await nibssService.transfer({
        senderAccount,
        recipientAccount,
        amount: Number(amount)
      });

      if (!["success", "successful"].includes(String(providerResult.status).toLowerCase())) {
        throw new ApiError(502, "Interbank transfer failed at provider");
      }

      const debitResult = await Account.updateOne(
        { _id: sender._id, balance: { $gte: Number(amount) } },
        { $inc: { balance: -Number(amount) } },
        { session }
      );

      if (debitResult.modifiedCount !== 1) {
        throw new ApiError(400, "Insufficient balance");
      }

      [transaction] = await Transaction.create(
        [
          {
            reference,
            senderAccount,
            recipientAccount,
            recipientBankCode,
            amount: Number(amount),
            type: "INTERBANK",
            status: "SUCCESS",
            description: description || `NibssByPhoenix reference: ${providerResult.reference || reference}`,
            customerId,
            participantCustomerIds: [customerId]
          }
        ],
        { session }
      );
    });

    return transaction;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  performIntrabankTransfer,
  performInterbankTransfer
};
