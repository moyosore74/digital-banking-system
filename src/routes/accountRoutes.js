const express = require("express");
const accountController = require("../controllers/accountController");
const { authenticate } = require("../middleware/auth");
const { loadOwnAccount } = require("../middleware/ownership");
const validateRequest = require("../middleware/validateRequest");
const { nameEnquiryValidator } = require("../validators/accountValidators");

const router = express.Router();

/**
 * @swagger
 * /api/accounts/create:
 *   post:
 *     security:
 *       - bearerAuth: []
 *     summary: Create an account for the authenticated verified customer
 *     tags: [Accounts]
 *     responses:
 *       201:
 *         description: Account created
 */
router.post("/create", authenticate, accountController.createAccount);

/**
 * @swagger
 * /api/accounts/name-enquiry/{accountNumber}:
 *   get:
 *     summary: Resolve account holder name
 *     tags: [Accounts]
 *     parameters:
 *       - in: path
 *         name: accountNumber
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Account holder found
 */
router.get("/name-enquiry/:accountNumber", nameEnquiryValidator, validateRequest, accountController.nameEnquiry);

/**
 * @swagger
 * /api/accounts/balance:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     summary: Retrieve authenticated customer's balance
 *     tags: [Accounts]
 *     responses:
 *       200:
 *         description: Balance retrieved
 */
router.get("/balance", authenticate, loadOwnAccount, accountController.getBalance);

router.get("/me", authenticate, accountController.getProfile);

module.exports = router;
