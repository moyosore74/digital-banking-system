const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");
const ApiError = require("../utils/ApiError");

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(401, "Authentication token is required");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const customer = await Customer.findById(decoded.sub).select("+verificationNumber");

    if (!customer) {
      throw new ApiError(401, "Invalid authentication token");
    }

    req.user = customer;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return next(new ApiError(401, "Invalid or expired authentication token"));
    }
    return next(error);
  }
};

module.exports = {
  authenticate
};
