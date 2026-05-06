const mongoose = require("mongoose");
const Account = require("../models/Account");
const Customer = require("../models/Customer");
const ApiError = require("../utils/ApiError");
const { successResponse } = require("../utils/response");
const { createAccountForCustomer } = require("../services/accountService");
const nibssService = require("../services/nibssService");

const createAccount = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    let account;

    await session.withTransaction(async () => {
      account = await createAccountForCustomer(req.user, session);
    });

    return successResponse(
      res,
      "Account created successfully",
      {
        accountNumber: account.accountNumber,
        balance: account.balance,
        customerId: account.customerId,
        status: account.status
      },
      201
    );
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
};

const nameEnquiry = async (req, res, next) => {
  try {
    const account = await Account.findOne({ accountNumber: req.params.accountNumber }).populate("customerId", "fullName");
    if (account) {
      return successResponse(res, "Account holder found", {
        accountNumber: account.accountNumber,
        accountName: account.customerId.fullName,
        status: account.status,
        source: "LOCAL"
      });
    }

    const providerAccount = await nibssService.nameEnquiry(req.params.accountNumber);
    if (!providerAccount) {
      throw new ApiError(404, "Account not found");
    }

    return successResponse(res, "Account holder found", {
      ...providerAccount,
      source: "NIBSS_BY_PHOENIX"
    });
  } catch (error) {
    return next(error);
  }
};

const getBalance = async (req, res, next) => {
  try {
    const providerBalance = await nibssService.balanceEnquiry(req.account.accountNumber);

    return successResponse(res, "Balance retrieved successfully", {
      accountNumber: req.account.accountNumber,
      balance: req.account.balance,
      status: req.account.status,
      providerBalance
    });
  } catch (error) {
    return next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.user._id);
    return successResponse(res, "Profile retrieved successfully", {
      id: customer._id,
      fullName: customer.fullName,
      email: customer.email,
      phoneNumber: customer.phoneNumber,
      dob: customer.dob,
      verificationType: customer.verificationType,
      verified: customer.verified,
      createdAt: customer.createdAt
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createAccount,
  nameEnquiry,
  getBalance,
  getProfile
};
