import { defineConfig } from "drizzle-kit";
import { dbCredentials } from "./src/db/credentials";

export default defineConfig({
  schema: "./src/db/schema.ts",
  dialect: "turso",
  dbCredentials,
});
