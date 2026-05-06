require("dotenv").config();

const nibssService = require("../services/nibssService");

const run = async () => {
  const email = process.env.NIBSS_FINTECH_EMAIL;
  const name = process.env.NIBSS_BANK_NAME;

  if (!email || !name) {
    throw new Error("NIBSS_FINTECH_EMAIL and NIBSS_BANK_NAME are required");
  }

  const result = await nibssService.onboardFintech({ email, name });
  console.log(JSON.stringify(result, null, 2));
};

run().catch((error) => {
  console.error(error.response?.data || error.message);
  process.exit(1);
});
