type Env = Record<string, string | undefined>;

/**
 * Turso connection. The Vercel Turso integration manages TURSO_DATABASE_URL / TURSO_AUTH_TOKEN and replaces them
 * when its secrets are rotated, which invalidates any copied token; so on Vercel they win, as a pair.
 * Only on Vercel (VERCEL=1, also during the build): a `vercel env pull` can put them into .env.local, and local
 * development must keep using DATABASE_URL (local.db) instead of the production database.
 */
export const pickDbCredentials = (env: Env) =>
  env.VERCEL && env.TURSO_DATABASE_URL
    ? { url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN }
    : { url: env.DATABASE_URL ?? "file:local.db", authToken: env.DATABASE_AUTH_TOKEN };

export const dbCredentials = pickDbCredentials(process.env);
