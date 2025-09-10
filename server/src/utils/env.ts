const getEnv = (key: string, defaultValue?: string) => {
  const value = process.env[key];
  if (defaultValue === undefined) {
    if (!value) {
      throw new Error(`La variable d'environnement ${key} n'est pas définie`);
    }
    return value;
  }
  return defaultValue;
};

export const PORT = getEnv("PORT", "5000");
export const MONGODB_URI = getEnv("MONGODB_URI");
export const JWT_SECRET = getEnv("JWT_SECRET");
export const JWT_REFRESH_SECRET = getEnv("JWT_REFRESH_SECRET");
export const JWT_ACCESS_EXPIRATION = getEnv("JWT_ACCESS_EXPIRATION", "15m");
export const JWT_REFRESH_EXPIRATION = getEnv("JWT_REFRESH_EXPIRATION", "7d");
export const RESEND_API_KEY = getEnv("RESEND_API_KEY");
export const EMAIL_FROM = getEnv("EMAIL_FROM");
export const EMAIL_FROM_NAME = getEnv("EMAIL_FROM_NAME");
export const COOKIE_SECURE = getEnv("COOKIE_SECURE", "false");
export const COOKIE_SAMESITE = getEnv("COOKIE_SAMESITE", "lax");
export const FRONTEND_URL = getEnv("FRONTEND_URL", "http://localhost:5173");
export const FRONTEND_RESET_PASSWORD_PATH = getEnv(
  "FRONTEND_RESET_PASSWORD_PATH",
  "/reset-password"
);
export const FRONTEND_VERIFY_EMAIL_PATH = getEnv(
  "FRONTEND_VERIFY_EMAIL_PATH",
  "/verify-email"
);
