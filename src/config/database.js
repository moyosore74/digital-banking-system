const mongoose = require("mongoose");
const logger = require("./logger");

const connectDatabase = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is required");
  }

  mongoose.set("strictQuery", true);

  await mongoose.connect(mongoUri);
  logger.info("MongoDB connected");
};

module.exports = connectDatabase;
