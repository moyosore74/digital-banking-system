require("dotenv").config();

const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const Account = require("../models/Account");
const Transaction = require("../models/Transaction");
const AuditLog = require("../models/AuditLog");
const connectDatabase = require("../config/database");
const { generateTransactionReference } = require("../utils/generators");

const seed = async () => {
  await connectDatabase();

  await Promise.all([
    Customer.deleteMany({}),
    Account.deleteMany({}),
    Transaction.deleteMany({}),
    AuditLog.deleteMany({})
  ]);

  const customers = await Customer.create([
    {
      fullName: "Ada Johnson",
      email: "ada@example.com",
      password: "Password123!",
      phoneNumber: "+2348011111111",
      dob: "1990-01-01",
      verificationType: "BVN",
      verificationNumber: "12345678901",
      verified: true
    },
    {
      fullName: "Tunde Bello",
      email: "tunde@example.com",
      password: "Password123!",
      phoneNumber: "+2348022222222",
      dob: "1995-05-10",
      verificationType: "NIN",
      verificationNumber: "10987654321",
      verified: true
    }
  ]);

  const accounts = await Account.create([
    {
      customerId: customers[0]._id,
      accountNumber: "7011111111",
      balance: 15000,
      status: "ACTIVE"
    },
    {
      customerId: customers[1]._id,
      accountNumber: "7022222222",
      balance: 15000,
      status: "ACTIVE"
    }
  ]);

  await Transaction.create(
    accounts.map((account) => ({
      reference: generateTransactionReference(),
      senderAccount: "SYSTEM",
      recipientAccount: account.accountNumber,
      amount: 15000,
      type: "ACCOUNT_FUNDING",
      status: "SUCCESS",
      description: "Seed initial account funding",
      customerId: account.customerId,
      participantCustomerIds: [account.customerId]
    }))
  );

  console.log("Seed completed");
  console.log("Login users:");
  console.log("ada@example.com / Password123! / account 7011111111");
  console.log("tunde@example.com / Password123! / account 7022222222");

  await mongoose.connection.close();
};

seed().catch(async (error) => {
  console.error(error);
  await mongoose.connection.close();
  process.exit(1);
});
