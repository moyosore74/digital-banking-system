const Account = require("../models/Account");
const Transaction = require("../models/Transaction");
const ApiError = require("../utils/ApiError");
const { generateAccountNumber, generateTransactionReference } = require("../utils/generators");
const nibssService = require("./nibssService");

const createAccountForCustomer = async (customer, session) => {
  if (!customer.verified) {
    throw new ApiError(403, "Only verified customers can create an account");
  }

  const existingAccount = await Account.findOne({ customerId: customer._id }).session(session);
  if (existingAccount) {
    throw new ApiError(409, "Customer already has an account");
  }

  const initialBalance = Number(process.env.INITIAL_ACCOUNT_FUNDING || 15000);
  let accountNumber;
  let account;
  const providerAccount = await nibssService.createAccount({
    kycType: customer.verificationType,
    kycID: customer.verificationNumber,
    dob: customer.dob
  });

  accountNumber = providerAccount.accountNumber;

  if (!accountNumber) {
    // Retry guards against rare random account-number collisions in mock/local mode.
    for (let attempt = 0; attempt < 5; attempt += 1) {
      accountNumber = generateAccountNumber();
      const collision = await Account.exists({ accountNumber }).session(session);
      if (!collision) break;
    }
  }

  [account] = await Account.create(
    [
      {
        customerId: customer._id,
        accountNumber,
        balance: Number(providerAccount.balance ?? initialBalance),
        status: "ACTIVE",
        provider: providerAccount.provider,
        providerResponse: providerAccount.raw
      }
    ],
    { session }
  );

  await Transaction.create(
    [
      {
        reference: generateTransactionReference(),
        senderAccount: "SYSTEM",
        recipientAccount: account.accountNumber,
        amount: Number(providerAccount.balance ?? initialBalance),
        type: "ACCOUNT_FUNDING",
        status: "SUCCESS",
        description: "Initial account funding",
        customerId: customer._id,
        participantCustomerIds: [customer._id]
      }
    ],
    { session }
  );

  return account;
};

module.exports = {
  createAccountForCustomer
};
