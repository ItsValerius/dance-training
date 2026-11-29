/**
 * Turso connection. The Vercel Turso integration manages TURSO_DATABASE_URL / TURSO_AUTH_TOKEN and replaces them
 * when its secrets are rotated, which invalidates any copied token; so they win, as a pair. DATABASE_URL /
 * DATABASE_AUTH_TOKEN stay for local and non-Vercel setups.
 */
export const dbCredentials = process.env.TURSO_DATABASE_URL
  ? { url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN }
  : { url: process.env.DATABASE_URL ?? "file:local.db", authToken: process.env.DATABASE_AUTH_TOKEN };
