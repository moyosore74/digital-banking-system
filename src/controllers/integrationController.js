const nibssService = require("../services/nibssService");
const { successResponse } = require("../utils/response");

const onboardFintech = async (req, res, next) => {
  try {
    const result = await nibssService.onboardFintech({
      name: req.body.name,
      email: req.body.email
    });

    return successResponse(res, "NibssByPhoenix fintech onboarding request submitted", result);
  } catch (error) {
    return next(error);
  }
};

const createSandboxIdentity = async (req, res, next) => {
  try {
    const result = await nibssService.createSandboxIdentity({
      fullName: req.body.fullName,
      phoneNumber: req.body.phoneNumber,
      verificationType: req.body.verificationType,
      verificationNumber: req.body.verificationNumber,
      dob: req.body.dob
    });

    return successResponse(res, "Sandbox BVN/NIN identity submitted", result, 201);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  onboardFintech,
  createSandboxIdentity
};
