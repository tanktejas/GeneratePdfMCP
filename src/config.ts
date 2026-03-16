import dotenv from "dotenv";
dotenv.config();

export const config = {
  PORT: Number(process.env.PORT) || 3000,
  MCP_PATH: process.env.MCP_PATH || "/mcp",
  VALID_TOKEN: process.env.MCP_VALID_TOKEN as string,

  MONGO_URI: process.env.MONGO_URI as string,

  AWS_REGION: process.env.AWS_REGION as string,
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID as string,
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY as string,
  S3_BUCKET: process.env.S3_BUCKET as string,
  S3_PUBLIC: (process.env.S3_PUBLIC || "true") === "true",
  S3_PREFIX: process.env.PDF_S3_PREFIX || "generated-pdfs",

  LLM_API_URL: process.env.LLM_API_URL as string,
  LLM_API_KEY: process.env.LLM_API_KEY as string,
  LLM_MODEL: process.env.LLM_MODEL || "default-model",

  PDF_TIMEOUT_MS: Number(process.env.PDF_TIMEOUT_MS) || 30000,
  PDF_PAPER_FORMAT: process.env.PDF_PAPER_FORMAT || "A4",
  BASE_PUBLIC_URL: process.env.BASE_PUBLIC_URL || ""
};
