import dotenv from "dotenv";
dotenv.config();

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key];
  if (value === undefined || value === null || value === "") {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new Error(`Environment variable ${key} is not set`);
  }
  return value;
}

export const config = {
  env: getEnvVar("NODE_ENV", "development"),
  port: parseInt(getEnvVar("PORT", "3000"), 10),
  mongoUri: getEnvVar("MONGO_URI"),
  logLevel: getEnvVar("LOG_LEVEL", "info"),
  jwtSecret: getEnvVar("JWT_SECRET", "changeme"), // example for auth
  swaggerPath: getEnvVar("SWAGGER_PATH", "/docs"), // path for swagger UI
  // Add more env variables as needed
};

export default config;
