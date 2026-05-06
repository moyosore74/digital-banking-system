const express = require("express");
const authController = require("../controllers/authController");
const { registerValidator, loginValidator } = require("../validators/authValidators");
const validateRequest = require("../middleware/validateRequest");
const { authLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register and verify a customer
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fullName, email, password, phoneNumber, dob, verificationType, verificationNumber]
 *             properties:
 *               fullName: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *               phoneNumber: { type: string }
 *               dob: { type: string, format: date }
 *               verificationType: { type: string, enum: [BVN, NIN] }
 *               verificationNumber: { type: string }
 *     responses:
 *       201:
 *         description: Customer registered
 */
router.post("/register", authLimiter, registerValidator, validateRequest, authController.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login customer
 *     tags: [Authentication]
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post("/login", authLimiter, loginValidator, validateRequest, authController.login);

module.exports = router;
