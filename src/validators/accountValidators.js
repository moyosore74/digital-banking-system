const { param } = require("express-validator");

const nameEnquiryValidator = [
  param("accountNumber").matches(/^\d{10}$/).withMessage("accountNumber must be 10 digits")
];

module.exports = {
  nameEnquiryValidator
};
