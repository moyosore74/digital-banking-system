const { body } = require("express-validator");

const fintechOnboardingValidator = [
  body("name").trim().isLength({ min: 2, max: 100 }).withMessage("Bank name is required"),
  body("email").isEmail().normalizeEmail().withMessage("A valid email is required")
];

const sandboxIdentityValidator = [
  body("fullName").trim().isLength({ min: 2, max: 100 }).withMessage("fullName must be 2-100 characters"),
  body("phoneNumber").optional().trim().matches(/^\+?\d{10,15}$/).withMessage("A valid phone number is required"),
  body("dob").isISO8601({ strict: true }).withMessage("dob must be a valid date in YYYY-MM-DD format"),
  body("verificationType").isIn(["BVN", "NIN"]).withMessage("verificationType must be BVN or NIN"),
  body("verificationNumber").trim().matches(/^\d{11}$/).withMessage("verificationNumber must be 11 digits")
];

module.exports = {
  fintechOnboardingValidator,
  sandboxIdentityValidator
};
