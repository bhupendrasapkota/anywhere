import dotenv from "dotenv";

dotenv.config();

const config = {
  apiKey: process.env.API_KEY,
  appUrl: process.env.APP_URL,
  jwtExpiration: process.env.JWT_EXPIRATION || '7d',
  jwtSecret: process.env.JWT_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
  mongoDBUrl: process.env.MONGODB_URL,
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
  requireEmailVerification: process.env.REQUIRE_EMAIL_VERIFICATION === 'true',
  enableRateLimiting: process.env.ENABLE_RATE_LIMITING !== 'false',
};

export default config;
