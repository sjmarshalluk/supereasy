import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.ts";

const url = process.env.DATABASE_URL;
if (!url) {
  // We don't throw at import time so build/typecheck still works without env;
  // queries will throw clearly at first use.
  console.warn("⚠ DATABASE_URL not set — DB queries will fail until configured.");
}

const queryClient = postgres(url ?? "postgresql://localhost/_unset", {
  max: 5,
  prepare: false,
});

export const db = drizzle(queryClient, { schema });
export { schema };
