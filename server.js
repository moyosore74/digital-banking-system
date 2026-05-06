require("dotenv").config();

const app = require("./src/app");
const connectDatabase = require("./src/config/database");
const logger = require("./src/config/logger");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      logger.info(`Digital Banking System API running on port ${PORT}`);
    });
  } catch (error) {
    logger.error("Failed to start server", { message: error.message, stack: error.stack });
    process.exit(1);
  }
};

startServer();
