"use server";

import { and, eq, gt, isNull, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionResult } from "@/components/action-form";
import { db } from "@/db";
import { completion, invitation, user } from "@/db/schema";
import { auth, requireUser } from "@/lib/auth";
import { isAssigned } from "@/lib/queries";
import { appUrl, sendMail } from "@/lib/mail";
import { hashToken } from "@/lib/tokens";

/** Student checks an exercise of a plan off (or un-checks it). Only current plans assigned to them. */
export async function setDone(planId: string, exerciseId: string, done: boolean): Promise<{ ok: boolean }> {
  const me = await requireUser();
  if (typeof planId !== "string" || typeof exerciseId !== "string" || !(await isAssigned(me.id, planId, exerciseId))) return { ok: false };
  try {
    if (done) await db.insert(completion).values({ userId: me.id, planId, exerciseId }).onConflictDoNothing();
    else await db.delete(completion).where(and(eq(completion.userId, me.id), eq(completion.planId, planId), eq(completion.exerciseId, exerciseId)));
  } catch (e) {
    console.error(e);
    return { ok: false };
  }
  revalidatePath("/");
  revalidatePath("/(app)/verlauf", "layout");
  revalidatePath("/(app)/trainer/plaene/[id]", "page");
  return { ok: true };
}

const signupSchema = z.object({
  name: z.string().trim().min(1, "Name fehlt").max(100),
  password: z.string().min(8, "Passwort muss mindestens 8 Zeichen haben").max(128),
});

/** Redeems an invite link: creates the student account and signs it in. */
export async function acceptInvite(token: string, _: ActionResult, data: FormData): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(Object.fromEntries(data));
  if (!parsed.success) return { error: parsed.error.issues.map((i) => i.message).join(", ") };
  const { name, password } = parsed.data;

  // claim the invite first so a double submit can't create two accounts
  const [invite] = await db
    .update(invitation)
    .set({ usedAt: new Date() })
    .where(and(eq(invitation.tokenHash, hashToken(token)), isNull(invitation.usedAt), gt(invitation.expiresAt, new Date())))
    .returning();
  if (!invite) return { error: "Diese Einladung ist abgelaufen oder wurde schon benutzt. Frag deinen Trainer nach einer neuen." };
  const email = invite.email;
  const taken = await db.query.user.findFirst({ where: eq(user.email, email), columns: { id: true } });
  if (taken) return { error: "Für diese E-Mail gibt es schon ein Konto. Melde dich an oder nutze „Passwort vergessen“." };

  try {
    await auth.api.createUser({
      body: { name, password, email },
    });
  } catch (e) {
    console.error(e);
    await db.update(invitation).set({ usedAt: null }).where(eq(invitation.id, invite.id));
    return { error: "Etwas ist schiefgelaufen. Bitte versuch es noch einmal." };
  }
  try {
    await sendMail(
      email,
      "Willkommen bei Tanztraining",
      `Hallo ${name},\n\ndein Konto ist fertig. Du meldest dich mit dieser E-Mail-Adresse an.\n\nAnmelden: ${appUrl("/anmelden")}\n\nPasswort vergessen? Auf der Anmeldeseite kannst du dir einen Link an diese Adresse schicken lassen.`,
    );
  } catch (e) {
    console.error(e); // the account exists; a missing welcome mail must not block sign-in
  }
  try {
    await auth.api.signInEmail({ body: { email, password }, headers: await headers() });
  } catch (e) {
    console.error(e);
    redirect("/anmelden"); // account exists; let them sign in by hand
  }
  redirect("/?willkommen=1");
}

// shortcut: in-memory throttle, per server instance; move to the DB if this runs on several instances
const lastResetMail = new Map<string, number>();

/** Sends a reset link if an account uses this email. Same answer either way. */
export async function requestReset(_: ActionResult, data: FormData): Promise<ActionResult> {
  const email = String(data.get("email") ?? "").trim().toLowerCase();
  if (!email) return { error: "E-Mail fehlt" };
  const last = lastResetMail.get(email) ?? 0;
  if (Date.now() - last > 5 * 60 * 1000) {
    lastResetMail.set(email, Date.now());
    try {
      await auth.api.requestPasswordReset({ body: { email, redirectTo: "/passwort-neu" } });
    } catch (e) {
      console.error(e);
    }
  }
  return { ok: Date.now() };
}

const ok = (): ActionResult => ({ ok: Date.now() });
const errorMessage = (e: unknown) => (console.error(e), "Etwas ist schiefgelaufen. Bitte versuch es noch einmal.");

export async function updateName(_: ActionResult, data: FormData): Promise<ActionResult> {
  const me = await requireUser();
  const parsed = z.string().trim().min(1, "Name fehlt").max(100).safeParse(data.get("name"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await db.update(user).set({ name: parsed.data, updatedAt: new Date() }).where(eq(user.id, me.id));
  revalidatePath("/", "layout");
  return ok();
}

export async function changeOwnEmail(_: ActionResult, data: FormData): Promise<ActionResult> {
  const me = await requireUser();
  const parsed = z.email("Keine gültige E-Mail-Adresse").trim().toLowerCase().max(200).safeParse(data.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const wrong = await wrongPassword(String(data.get("password") ?? ""));
  if (wrong) return { error: wrong };
  const taken = await db.query.user.findFirst({ where: and(eq(user.email, parsed.data), ne(user.id, me.id)) });
  if (taken) return { error: "Diese E-Mail-Adresse hat schon ein anderes Konto" };
  await db.update(user).set({ email: parsed.data, updatedAt: new Date() }).where(eq(user.id, me.id));
  revalidatePath("/", "layout");
  return ok();
}

/** German error message if `password` isn't the current user's password, else null. */
async function wrongPassword(password: string) {
  try {
    await auth.api.verifyPassword({ body: { password }, headers: await headers() });
    return null;
  } catch (e) {
    // better-auth wants a recent login for this (default: within a day)
    if ((e as { body?: { code?: string } }).body?.code === "SESSION_NOT_FRESH") return "Bitte melde dich einmal neu an und versuch es dann noch einmal.";
    return "Das Passwort stimmt nicht.";
  }
}

export async function changeOwnPassword(_: ActionResult, data: FormData): Promise<ActionResult> {
  await requireUser();
  const newPassword = String(data.get("newPassword") ?? "");
  if (newPassword.length < 8) return { error: "Das neue Passwort braucht mindestens 8 Zeichen." };
  if (newPassword !== data.get("repeat")) return { error: "Die beiden neuen Passwörter sind nicht gleich." };
  try {
    // signs out every other device; this one gets a fresh session cookie
    await auth.api.changePassword({ body: { currentPassword: String(data.get("currentPassword") ?? ""), newPassword, revokeOtherSessions: true }, headers: await headers() });
  } catch (e) {
    const code = (e as { body?: { code?: string } }).body?.code;
    if (code === "INVALID_PASSWORD") return { error: "Das aktuelle Passwort stimmt nicht." };
    if (code === "SESSION_NOT_FRESH") return { error: "Bitte melde dich einmal neu an und versuch es dann noch einmal." };
    return { error: errorMessage(e) };
  }
  return ok();
}

// shortcut: the avatar is a small data URL in user.image (~10 KB, resized in the browser); move to Blob storage if it ever needs to be bigger
const avatarSchema = z.union([z.literal(""), z.string().max(60_000, "Bild ist zu groß").regex(/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/, "Kein gültiges Bild")]);

export async function setAvatar(_: ActionResult, data: FormData): Promise<ActionResult> {
  const me = await requireUser();
  const parsed = avatarSchema.safeParse(data.get("image") ?? "");
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await db.update(user).set({ image: parsed.data || null, updatedAt: new Date() }).where(eq(user.id, me.id));
  revalidatePath("/", "layout");
  return ok();
}
