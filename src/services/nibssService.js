const axios = require("axios");
const ApiError = require("../utils/ApiError");

const baseURL = process.env.NIBSS_BASE_URL || "https://nibssbyphoenix.onrender.com";

const nibssClient = axios.create({
  baseURL,
  timeout: Number(process.env.NIBSS_TIMEOUT_MS || 15000)
});

let cachedToken = null;
let cachedTokenExpiresAt = 0;

const isMockMode = () => process.env.NIBSS_MOCK_MODE !== "false";

const unwrap = (data) => data?.data || data;

const providerError = (message, error) => {
  const response = error.response;

  return new ApiError(response?.status || 502, message, {
    provider: "NIBSS_BY_PHOENIX",
    providerStatus: response?.status,
    providerResponse: response?.data,
    message: error.message
  });
};

const parseFullName = (fullName) => {
  const parts = fullName.trim().split(/\s+/);
  const firstName = parts.shift();
  const lastName = parts.length ? parts.join(" ") : firstName;
  return { firstName, lastName };
};

const getAuthToken = async ({ forceRefresh = false } = {}) => {
  if (isMockMode()) return "mock-nibss-token";

  if (!forceRefresh && cachedToken && cachedTokenExpiresAt > Date.now() + 30000) {
    return cachedToken;
  }

  const apiKey = process.env.NIBSS_API_KEY;
  const apiSecret = process.env.NIBSS_SECRET;

  if (!apiKey || !apiSecret) {
    throw new ApiError(500, "NIBSS_API_KEY and NIBSS_SECRET are required when NIBSS_MOCK_MODE=false");
  }

  try {
    const { data } = await nibssClient.post("/api/auth/token", { apiKey, apiSecret });
    const payload = unwrap(data);
    const token = payload.token || payload.accessToken || payload.jwt || data.token || data.accessToken;

    if (!token) {
      throw new ApiError(502, "NibssByPhoenix token response did not include a token", data);
    }

    cachedToken = token;
    cachedTokenExpiresAt = Date.now() + Number(process.env.NIBSS_TOKEN_TTL_SECONDS || 3300) * 1000;
    return cachedToken;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw providerError("Unable to authenticate with NibssByPhoenix", error);
  }
};

const authorizedRequest = async (config) => {
  const token = await getAuthToken();

  try {
    return await nibssClient.request({
      ...config,
      headers: {
        "Content-Type": "application/json",
        ...(config.headers || {}),
        Authorization: `Bearer ${token}`
      }
    });
  } catch (error) {
    if (error.response?.status === 401 && !config.__retried) {
      cachedToken = null;
      const freshToken = await getAuthToken({ forceRefresh: true });
      return nibssClient.request({
        ...config,
        __retried: true,
        headers: {
          "Content-Type": "application/json",
          ...(config.headers || {}),
          Authorization: `Bearer ${freshToken}`
        }
      });
    }

    throw error;
  }
};

const onboardFintech = async ({ name, email }) => {
  if (!name || !email) {
    throw new ApiError(400, "Bank name and email are required for NibssByPhoenix fintech onboarding");
  }

  try {
    const { data } = await nibssClient.post("/api/fintech/onboard", { name, email });
    return unwrap(data);
  } catch (error) {
    throw providerError("Unable to onboard fintech with NibssByPhoenix", error);
  }
};

const createSandboxIdentity = async ({ fullName, phoneNumber, verificationType, verificationNumber, dob }) => {
  const { firstName, lastName } = parseFullName(fullName);
  const normalizedType = verificationType.toUpperCase();
  const endpoint = normalizedType === "BVN" ? "/api/insertBvn" : "/api/insertNin";
  const identityKey = normalizedType === "BVN" ? "bvn" : "nin";
  const payload = {
    [identityKey]: verificationNumber,
    firstName,
    lastName,
    dob
  };

  if (normalizedType === "BVN") {
    payload.phone = phoneNumber;
  }

  if (isMockMode()) {
    return {
      provider: "NIBSS_BY_PHOENIX_MOCK",
      created: true,
      payload
    };
  }

  try {
    const { data } = await nibssClient.post(endpoint, payload);
    return unwrap(data);
  } catch (error) {
    if (error.response?.status === 400 || error.response?.status === 409) {
      return {
        provider: "NIBSS_BY_PHOENIX",
        created: false,
        reason: "Sandbox identity may already exist",
        providerResponse: error.response.data
      };
    }

    throw providerError("Unable to create sandbox BVN/NIN identity", error);
  }
};

const verifyIdentity = async ({ verificationType, verificationNumber }) => {
  const normalizedType = verificationType.toUpperCase();
  const endpoint = normalizedType === "BVN" ? "/api/validateBvn" : "/api/validateNin";
  const identityKey = normalizedType === "BVN" ? "bvn" : "nin";

  if (isMockMode()) {
    const verified = /^\d{11}$/.test(verificationNumber);
    return {
      verified,
      provider: "NIBSS_BY_PHOENIX_MOCK",
      verificationType: normalizedType,
      verificationNumber,
      reason: verified ? "Verification successful" : "Invalid verification number"
    };
  }

  try {
    const { data } = await nibssClient.post(endpoint, { [identityKey]: verificationNumber });
    return {
      verified: true,
      provider: "NIBSS_BY_PHOENIX",
      raw: unwrap(data)
    };
  } catch (error) {
    if (error.response?.status === 400 || error.response?.status === 404) {
      return {
        verified: false,
        provider: "NIBSS_BY_PHOENIX",
        raw: error.response.data
      };
    }

    throw providerError("Identity verification provider unavailable", error);
  }
};

const createAccount = async ({ kycType, kycID, dob }) => {
  if (isMockMode()) {
    return {
      provider: "NIBSS_BY_PHOENIX_MOCK",
      accountNumber: null,
      balance: Number(process.env.INITIAL_ACCOUNT_FUNDING || 15000),
      raw: { kycType, kycID, dob }
    };
  }

  try {
    const { data } = await authorizedRequest({
      method: "POST",
      url: "/api/account/create",
      data: { kycType, kycID, dob }
    });
    const payload = unwrap(data);

    return {
      provider: "NIBSS_BY_PHOENIX",
      accountNumber: payload.accountNumber || payload.account?.accountNumber || payload.data?.accountNumber,
      balance: payload.balance || payload.account?.balance,
      raw: payload
    };
  } catch (error) {
    throw providerError("Unable to create account with NibssByPhoenix", error);
  }
};

const nameEnquiry = async (accountNumber) => {
  if (isMockMode()) {
    return null;
  }

  try {
    const { data } = await authorizedRequest({
      method: "GET",
      url: `/api/account/name-enquiry/${accountNumber}`
    });
    return unwrap(data);
  } catch (error) {
    if (error.response?.status === 404) return null;
    throw providerError("Unable to complete NibssByPhoenix name enquiry", error);
  }
};

const balanceEnquiry = async (accountNumber) => {
  if (isMockMode()) {
    return null;
  }

  try {
    const { data } = await authorizedRequest({
      method: "GET",
      url: `/api/account/balance/${accountNumber}`
    });
    return unwrap(data);
  } catch (error) {
    throw providerError("Unable to retrieve NibssByPhoenix account balance", error);
  }
};

const transfer = async ({ senderAccount, recipientAccount, amount }) => {
  if (isMockMode()) {
    return {
      status: "SUCCESS",
      reference: `NIBSS-MOCK-${Date.now()}`,
      raw: {
        from: senderAccount,
        to: recipientAccount,
        amount
      }
    };
  }

  try {
    const { data } = await authorizedRequest({
      method: "POST",
      url: "/api/transfer",
      data: {
        from: senderAccount,
        to: recipientAccount,
        amount
      }
    });
    const payload = unwrap(data);

    return {
      status: payload.status || "SUCCESS",
      reference: payload.reference || payload.ref || payload.transactionRef || payload.transaction?.reference,
      raw: payload
    };
  } catch (error) {
    throw providerError("NibssByPhoenix transfer failed", error);
  }
};

const transactionStatus = async (reference) => {
  if (isMockMode()) {
    return null;
  }

  try {
    const { data } = await authorizedRequest({
      method: "GET",
      url: `/api/transaction/${reference}`
    });
    return unwrap(data);
  } catch (error) {
    if (error.response?.status === 404) return null;
    throw providerError("Unable to retrieve NibssByPhoenix transaction status", error);
  }
};

const listAccounts = async () => {
  if (isMockMode()) {
    return [];
  }

  try {
    const { data } = await authorizedRequest({
      method: "GET",
      url: "/api/accounts"
    });
    return unwrap(data);
  } catch (error) {
    throw providerError("Unable to retrieve NibssByPhoenix fintech accounts", error);
  }
};

module.exports = {
  onboardFintech,
  getAuthToken,
  createSandboxIdentity,
  verifyIdentity,
  createAccount,
  nameEnquiry,
  balanceEnquiry,
  transfer,
  transactionStatus,
  listAccounts
};
