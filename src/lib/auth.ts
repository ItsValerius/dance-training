import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { describe, isAbortedPrerender, redact } from "@/lib/log-safety";
import { sendMail } from "@/lib/mail";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "sqlite" }),
  // Accounts are created by trainers only (admin plugin), never by public sign-up.
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendMail(
        user.email,
        "Tanztraining: neues Passwort",
        `Hallo ${user.name},\n\nüber diesen Link kannst du ein neues Passwort für die Tanztraining-Plattform festlegen (1 Stunde gültig):\n${url}\n\nWenn du das nicht angefordert hast, kannst du diese Mail ignorieren.`,
      );
    },
  },
  plugins: [admin(), nextCookies()],
  // unexpected errors go to the route handler, which logs them redacted (better-call would print them raw)
  onAPIError: { throw: true },
  logger: {
    log(level, message, ...args) {
      if (args.some(isAbortedPrerender)) return; // routine, see log-safety.ts
      const out = level === "error" ? console.error : level === "warn" ? console.warn : console.log;
      out(`[Better Auth] ${redact(message)}`, ...args.map((a) => (a instanceof Error ? describe(a) : a)));
    },
  },
});

// Roles: better-auth admin plugin's "admin" = trainer, default "user" = student.
export const isTrainer = (user: { role?: string | null }) => user.role === "admin";

// cache: Nav and the page both need the session; dedupe to one lookup per request
export const getSession = cache(async () => {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch (e) {
    // Next logs what we throw; without this a failed lookup would print the session token from the query params.
    // An aborted prerender must reach Next unchanged, it recognises and swallows it.
    if (isAbortedPrerender(e)) throw e;
    throw new Error(`Session lookup failed: ${describe(e)}`);
  }
});

export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/anmelden");
  return session.user;
}

export async function requireTrainer() {
  const user = await requireUser();
  if (!isTrainer(user)) redirect("/");
  return user;
}
