import dotenv from "dotenv";

dotenv.config();

const REQUIRED_ENV_KEYS = [
  "DB_HOST",
  "DB_NAME",
  "DB_USER",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
];

for (const key of REQUIRED_ENV_KEYS) {
  if (!process.env[key]) {
    throw new Error(`Missing required env variable: ${key}`);
  }
}

const getBoolean = (value, fallback = false) => {
  if (value === undefined) {
    return fallback;
  }
  return value === "true";
};

const getNumber = (value, fallback) => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }
  return Number(value);
};

export const env = {
  port: getNumber(process.env.PORT, 5000),
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  db: {
    host: process.env.DB_HOST,
    port: getNumber(process.env.DB_PORT, 3306),
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || "",
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  },
  redisUrl: process.env.REDIS_URL || "redis://127.0.0.1:6379",
  mail: {
    host: process.env.MAIL_HOST,
    port: getNumber(process.env.MAIL_PORT, 587),
    secure: getBoolean(process.env.MAIL_SECURE, false),
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
    from: process.env.MAIL_FROM || "noreply@example.com",
  },
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  googleRedirectUri: process.env.GOOGLE_REDIRECT_URI || "",
};
