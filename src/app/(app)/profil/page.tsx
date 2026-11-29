import Link from "next/link";
import { changeOwnPassword, updateName } from "@/app/actions";
import { ActionForm, FieldError, SubmitButton } from "@/components/action-form";
import { PasswordInput } from "@/components/password-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireUser } from "@/lib/auth";

// One layout for every role (not the trainer tab width): the page is personal, not a trainer tab, and a
// role-independent shell lets loading.tsx match it exactly.
export default async function ProfilePage() {
  const me = await requireUser();

  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 px-4 pt-6 pb-16">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight">Profil</h1>
        <p className="text-muted-foreground">
          Du meldest dich an mit <span className="font-semibold break-all text-foreground">{me.email}</span>.
        </p>
      </div>

      <section aria-labelledby="name-heading" className="surface space-y-4 p-4 sm:p-6">
        <h2 id="name-heading" className="text-lg font-bold">Name</h2>
        <ActionForm action={updateName} resetOnSuccess={false} success="Gespeichert." className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="name" className="sr-only">Name</Label>
            <Input id="name" name="name" required maxLength={100} defaultValue={me.name} autoComplete="name" />
            <FieldError name="name" />
          </div>
          <SubmitButton className="justify-self-start">Speichern</SubmitButton>
        </ActionForm>
      </section>

      <section aria-labelledby="password-heading" className="surface space-y-4 p-4 sm:p-6">
        <div className="space-y-1">
          <h2 id="password-heading" className="text-lg font-bold">Passwort</h2>
          <p className="text-sm text-pretty text-muted-foreground">Wenn du dein Passwort änderst, wirst du auf deinen anderen Geräten abgemeldet.</p>
        </div>
        <ActionForm action={changeOwnPassword} success="Dein Passwort ist geändert." className="grid gap-3">
          <div className="grid gap-1.5">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="currentPassword">Aktuelles Passwort</Label>
              <Link
                href={`/passwort-vergessen?von=profil&email=${encodeURIComponent(me.email)}`}
                className="-my-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline"
              >
                Vergessen?
              </Link>
            </div>
            <PasswordInput id="currentPassword" name="currentPassword" required autoComplete="current-password" />
            <FieldError name="currentPassword" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="newPassword">Neues Passwort</Label>
            <PasswordInput id="newPassword" name="newPassword" required minLength={8} maxLength={128} autoComplete="new-password" aria-describedby="newPassword-hint" />
            <p id="newPassword-hint" className="text-sm text-muted-foreground">Mindestens 8 Zeichen.</p>
            <FieldError name="newPassword" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="repeat">Noch einmal</Label>
            <PasswordInput id="repeat" name="repeat" required minLength={8} maxLength={128} autoComplete="new-password" />
            <FieldError name="repeat" />
          </div>
          <SubmitButton className="justify-self-start">Passwort ändern</SubmitButton>
        </ActionForm>
      </section>
    </main>
  );
}
