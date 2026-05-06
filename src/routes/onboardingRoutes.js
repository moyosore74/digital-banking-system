const express = require("express");
const onboardingController = require("../controllers/onboardingController");
const { onboardingValidator } = require("../validators/onboardingValidators");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

/**
 * @swagger
 * /api/onboarding:
 *   post:
 *     summary: Onboard and verify a customer
 *     tags: [Onboarding]
 *     responses:
 *       201:
 *         description: Customer onboarded and verified
 */
router.post("/", onboardingValidator, validateRequest, onboardingController.onboardCustomer);

module.exports = router;
