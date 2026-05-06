const crypto = require("crypto");

const generateAccountNumber = () => {
  const bankPrefix = "70";
  const randomDigits = crypto.randomInt(10000000, 99999999).toString();
  return `${bankPrefix}${randomDigits}`;
};

const generateTransactionReference = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(6).toString("hex").toUpperCase();
  return `DBS-${timestamp}-${random}`;
};

module.exports = {
  generateAccountNumber,
  generateTransactionReference
};
