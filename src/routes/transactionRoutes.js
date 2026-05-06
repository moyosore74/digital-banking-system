const express = require("express");
const transactionController = require("../controllers/transactionController");
const { authenticate } = require("../middleware/auth");
const { ensureTransactionOwnership } = require("../middleware/ownership");
const validateRequest = require("../middleware/validateRequest");
const {
  intrabankTransferValidator,
  interbankTransferValidator,
  statusValidator,
  historyValidator
} = require("../validators/transactionValidators");

const router = express.Router();

/**
 * @swagger
 * /api/transactions/transfer/intrabank:
 *   post:
 *     security:
 *       - bearerAuth: []
 *     summary: Transfer funds to another account in this bank
 *     tags: [Transactions]
 *     responses:
 *       201:
 *         description: Transfer successful
 */
router.post(
  "/transfer/intrabank",
  authenticate,
  intrabankTransferValidator,
  validateRequest,
  transactionController.intrabankTransfer
);

/**
 * @swagger
 * /api/transactions/transfer/interbank:
 *   post:
 *     security:
 *       - bearerAuth: []
 *     summary: Transfer funds to another bank using NIBSS integration structure
 *     tags: [Transactions]
 *     responses:
 *       201:
 *         description: Transfer successful
 */
router.post(
  "/transfer/interbank",
  authenticate,
  interbankTransferValidator,
  validateRequest,
  transactionController.interbankTransfer
);

/**
 * @swagger
 * /api/transactions/status/{reference}:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     summary: Retrieve owned transaction status
 *     tags: [Transactions]
 *     responses:
 *       200:
 *         description: Transaction retrieved
 */
router.get(
  "/status/:reference",
  authenticate,
  statusValidator,
  validateRequest,
  ensureTransactionOwnership,
  transactionController.getTransactionStatus
);

/**
 * @swagger
 * /api/transactions/history:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     summary: Retrieve authenticated customer's transaction history
 *     tags: [Transactions]
 *     responses:
 *       200:
 *         description: History retrieved
 */
router.get(
  "/history",
  authenticate,
  historyValidator,
  validateRequest,
  transactionController.getTransactionHistory
);

module.exports = router;
