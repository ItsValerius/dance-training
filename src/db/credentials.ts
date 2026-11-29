/**
 * Turso connection. The Vercel Turso integration manages TURSO_DATABASE_URL / TURSO_AUTH_TOKEN and replaces them
 * when its secrets are rotated, which invalidates any copied token; so on Vercel they win, as a pair.
 * Only on Vercel (VERCEL=1, also during the build): a `vercel env pull` can put them into .env.local, and local
 * development must keep using DATABASE_URL (local.db) instead of the production database.
 */
export const dbCredentials = process.env.VERCEL && process.env.TURSO_DATABASE_URL
  ? { url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN }
  : { url: process.env.DATABASE_URL ?? "file:local.db", authToken: process.env.DATABASE_AUTH_TOKEN };
