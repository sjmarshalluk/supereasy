import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Load .env.local first (matches Next.js convention), then .env as fallback.
config({ path: ".env.local" });
config({ path: ".env" });

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgresql://localhost/_unset",
  },
  verbose: true,
  strict: true,
});
