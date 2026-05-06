const { body, param, query } = require("express-validator");

const intrabankTransferValidator = [
  body("senderAccount").matches(/^\d{10}$/).withMessage("senderAccount must be 10 digits"),
  body("recipientAccount").matches(/^\d{10}$/).withMessage("recipientAccount must be 10 digits"),
  body("amount").isFloat({ gt: 0 }).withMessage("amount must be greater than zero"),
  body("description").optional().trim().isLength({ max: 250 }).withMessage("description cannot exceed 250 characters")
];

const interbankTransferValidator = [
  body("senderAccount").matches(/^\d{10}$/).withMessage("senderAccount must be 10 digits"),
  body("recipientAccount").matches(/^\d{10}$/).withMessage("recipientAccount must be 10 digits"),
  body("recipientBankCode").trim().matches(/^\d{3,6}$/).withMessage("recipientBankCode must be 3-6 digits"),
  body("amount").isFloat({ gt: 0 }).withMessage("amount must be greater than zero"),
  body("description").optional().trim().isLength({ max: 250 }).withMessage("description cannot exceed 250 characters")
];

const statusValidator = [
  param("reference").trim().notEmpty().withMessage("reference is required")
];

const historyValidator = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be at least 1"),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be between 1 and 100"),
  query("sort").optional().isIn(["asc", "desc"]).withMessage("sort must be asc or desc")
];

module.exports = {
  intrabankTransferValidator,
  interbankTransferValidator,
  statusValidator,
  historyValidator
};
