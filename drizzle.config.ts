import { defineConfig } from "drizzle-kit";

// drizzle-kit keeps its journal and snapshots in `drizzle/meta`, and `bun run db:generate` moves each new SQL file
// into `migrations/`, which Alchemy applies. See decision 0003.
export default defineConfig({
  dialect: "sqlite",
  out: "drizzle",
  schema: "src/lib/database/schema.ts",
});
