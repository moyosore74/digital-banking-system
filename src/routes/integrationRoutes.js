const express = require("express");
const integrationController = require("../controllers/integrationController");
const validateRequest = require("../middleware/validateRequest");
const {
  fintechOnboardingValidator,
  sandboxIdentityValidator
} = require("../validators/integrationValidators");

const router = express.Router();

router.post(
  "/nibss/onboard-fintech",
  fintechOnboardingValidator,
  validateRequest,
  integrationController.onboardFintech
);

router.post(
  "/nibss/sandbox-identity",
  sandboxIdentityValidator,
  validateRequest,
  integrationController.createSandboxIdentity
);

module.exports = router;
