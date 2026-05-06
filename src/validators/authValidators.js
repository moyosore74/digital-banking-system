const { body } = require("express-validator");

const registerValidator = [
  body("fullName").trim().isLength({ min: 2, max: 100 }).withMessage("fullName must be 2-100 characters"),
  body("email").isEmail().normalizeEmail().withMessage("A valid email is required"),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
  body("phoneNumber").trim().matches(/^\+?\d{10,15}$/).withMessage("A valid phone number is required"),
  body("dob").isISO8601({ strict: true }).withMessage("dob must be a valid date in YYYY-MM-DD format"),
  body("verificationType").isIn(["BVN", "NIN"]).withMessage("verificationType must be BVN or NIN"),
  body("verificationNumber").trim().matches(/^\d{11}$/).withMessage("verificationNumber must be 11 digits")
];

const loginValidator = [
  body("email").isEmail().normalizeEmail().withMessage("A valid email is required"),
  body("password").notEmpty().withMessage("Password is required")
];

module.exports = {
  registerValidator,
  loginValidator
};
