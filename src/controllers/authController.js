const Customer = require("../models/Customer");
const ApiError = require("../utils/ApiError");
const { successResponse } = require("../utils/response");
const { signToken } = require("../utils/token");
const nibssService = require("../services/nibssService");

const register = async (req, res, next) => {
  try {
    const { fullName, email, password, phoneNumber, dob, verificationType, verificationNumber } = req.body;

    if (process.env.NIBSS_CREATE_TEST_KYC === "true") {
      await nibssService.createSandboxIdentity({
        fullName,
        phoneNumber,
        verificationType,
        verificationNumber,
        dob
      });
    }

    const verification = await nibssService.verifyIdentity({
      verificationType,
      verificationNumber
    });

    if (!verification.verified) {
      throw new ApiError(400, "Customer verification failed", verification);
    }

    const customer = await Customer.create({
      fullName,
      email,
      password,
      phoneNumber,
      dob,
      verificationType,
      verificationNumber,
      verified: true,
      verificationProviderResponse: verification.raw || verification
    });

    const token = signToken(customer);

    return successResponse(
      res,
      "Customer registered successfully",
      {
        token,
        customer: {
          id: customer._id,
          fullName: customer.fullName,
          email: customer.email,
          phoneNumber: customer.phoneNumber,
          dob: customer.dob,
          verificationType: customer.verificationType,
          verified: customer.verified
        }
      },
      201
    );
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const customer = await Customer.findOne({ email }).select("+password +failedLoginAttempts +lockUntil");

    if (!customer) {
      throw new ApiError(401, "Invalid email or password");
    }

    if (customer.isLocked()) {
      throw new ApiError(423, "Account temporarily locked after too many failed login attempts");
    }

    const passwordMatches = await customer.comparePassword(password);
    if (!passwordMatches) {
      await customer.registerFailedLogin();
      throw new ApiError(401, "Invalid email or password");
    }

    await customer.resetLoginLock();
    const token = signToken(customer);

    return successResponse(res, "Login successful", {
      token,
      customer: {
        id: customer._id,
        fullName: customer.fullName,
        email: customer.email,
        phoneNumber: customer.phoneNumber,
        dob: customer.dob,
        verified: customer.verified
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  login
};
