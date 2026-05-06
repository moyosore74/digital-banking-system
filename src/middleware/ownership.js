const Account = require("../models/Account");
const Transaction = require("../models/Transaction");
const ApiError = require("../utils/ApiError");

const loadOwnAccount = async (req, res, next) => {
  try {
    const account = await Account.findOne({ customerId: req.user._id });
    if (!account) {
      throw new ApiError(404, "Authenticated customer does not have an account");
    }

    req.account = account;
    return next();
  } catch (error) {
    return next(error);
  }
};

const ensureTransactionOwnership = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      reference: req.params.reference,
      participantCustomerIds: req.user._id
    });

    if (!transaction) {
      throw new ApiError(404, "Transaction not found");
    }

    req.transaction = transaction;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  loadOwnAccount,
  ensureTransactionOwnership
};
