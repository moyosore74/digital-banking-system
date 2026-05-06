const Transaction = require("../models/Transaction");
const { successResponse } = require("../utils/response");
const transactionService = require("../services/transactionService");
const nibssService = require("../services/nibssService");

const intrabankTransfer = async (req, res, next) => {
  try {
    const transaction = await transactionService.performIntrabankTransfer({
      customerId: req.user._id,
      senderAccount: req.body.senderAccount,
      recipientAccount: req.body.recipientAccount,
      amount: req.body.amount,
      description: req.body.description
    });

    return successResponse(
      res,
      "Intrabank transfer successful",
      {
        reference: transaction.reference,
        status: transaction.status
      },
      201
    );
  } catch (error) {
    return next(error);
  }
};

const interbankTransfer = async (req, res, next) => {
  try {
    const transaction = await transactionService.performInterbankTransfer({
      customerId: req.user._id,
      senderAccount: req.body.senderAccount,
      recipientAccount: req.body.recipientAccount,
      recipientBankCode: req.body.recipientBankCode,
      amount: req.body.amount,
      description: req.body.description
    });

    return successResponse(
      res,
      "Interbank transfer successful",
      {
        reference: transaction.reference,
        status: transaction.status
      },
      201
    );
  } catch (error) {
    return next(error);
  }
};

const getTransactionStatus = async (req, res, next) => {
  try {
    const providerStatus = await nibssService.transactionStatus(req.transaction.reference);

    return successResponse(res, "Transaction status retrieved successfully", {
      reference: req.transaction.reference,
      senderAccount: req.transaction.senderAccount,
      recipientAccount: req.transaction.recipientAccount,
      recipientBankCode: req.transaction.recipientBankCode,
      amount: req.transaction.amount,
      type: req.transaction.type,
      status: req.transaction.status,
      createdAt: req.transaction.createdAt,
      providerStatus
    });
  } catch (error) {
    return next(error);
  }
};

const getTransactionHistory = async (req, res, next) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    const sort = req.query.sort === "asc" ? 1 : -1;
    const skip = (page - 1) * limit;

    const filter = { participantCustomerIds: req.user._id };

    const [transactions, total] = await Promise.all([
      Transaction.find(filter).sort({ createdAt: sort }).skip(skip).limit(limit),
      Transaction.countDocuments(filter)
    ]);

    return successResponse(
      res,
      "Transaction history retrieved successfully",
      transactions,
      200,
      {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    );
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  intrabankTransfer,
  interbankTransfer,
  getTransactionStatus,
  getTransactionHistory
};
