require("dotenv").config();

const corsOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

function validateJwtExpiresIn(value = process.env.JWT_EXPIRES_IN) {
  if (value === undefined || value === "") return "1d";
  if (/^\d+$/.test(value)) {
    throw new Error(
      "JWT_EXPIRES_IN must include a unit (for example 15m, 1h, 1d). A number without a unit is read as milliseconds.",
    );
  }

  const match = /^(\d+)(m|h|d)$/.exec(value);
  if (!match) {
    throw new Error(
      "JWT_EXPIRES_IN must be a positive integer followed by m, h, or d (minutes, hours, or days), with a minimum duration of 1 minute.",
    );
  }

  const amount = Number(match[1]);
  if (!Number.isSafeInteger(amount) || amount < 1) {
    throw new Error(
      "JWT_EXPIRES_IN must be a positive integer followed by m, h, or d (minutes, hours, or days), with a minimum duration of 1 minute.",
    );
  }
  return value;
}

function validateTrustProxy(
  value = process.env.TRUST_PROXY,
  nodeEnv = process.env.NODE_ENV,
) {
  if (value === undefined) return nodeEnv === "production" ? 1 : 0;
  const hops = Number(value);
  if (!/^\d+$/.test(value) || !Number.isInteger(hops) || hops > 3) {
    throw new Error("TRUST_PROXY must be an integer between 0 and 3");
  }
  return hops;
}

/**
 * Validate required runtime settings before starting the API.
 * @returns {{ nodeEnv: string, port: number, mongoUri: string, jwtSecret: string, jwtExpiresIn: string, trustProxy: number, corsOrigins: string[] }}
 */
function validateEnv() {
  const missing = ["MONGODB_URI", "JWT_SECRET"].filter(
    (key) => !process.env[key],
  );
  if (missing.length) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
  }

  if (
    process.env.NODE_ENV === "production" &&
    process.env.JWT_SECRET.length < 32
  ) {
    throw new Error("JWT_SECRET must be at least 32 characters in production");
  }

  const port = Number(process.env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }

  const jwtExpiresIn = validateJwtExpiresIn();
  const trustProxy = validateTrustProxy();

  return {
    nodeEnv: process.env.NODE_ENV || "development",
    port,
    mongoUri: process.env.MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn,
    trustProxy,
    corsOrigins,
  };
}

module.exports = {
  validateEnv,
  validateJwtExpiresIn,
  validateTrustProxy,
  corsOrigins,
};
