const jwt = require("jsonwebtoken");

const signToken = (customer) => {
  return jwt.sign(
    {
      sub: customer._id.toString(),
      email: customer.email
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
  );
};

module.exports = {
  signToken
};
