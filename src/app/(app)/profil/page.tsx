import Link from "next/link";
import { cn } from "cn";
import { changeOwnPassword, updateName } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isTrainer, requireUser } from "@/lib/auth";

export default async function ProfilePage() {
  const me = await requireUser();
  const trainer = isTrainer(me);

  return (
    // trainers keep the width and heading of their other tabs; the forms stay one readable column either way
    <main className={cn("mx-auto w-full space-y-6 px-4 pt-6 pb-16", trainer ? "max-w-5xl" : "max-w-2xl")}>
      <div className="space-y-1">
        <h1 className={cn("font-extrabold tracking-tight", trainer ? "text-3xl" : "text-2xl")}>Profil</h1>
        <p className="text-muted-foreground">
          Du meldest dich an mit <span className="font-semibold break-all text-foreground">{me.email}</span>.
        </p>
      </div>

      <div className="max-w-2xl space-y-6">
        <section aria-labelledby="name-heading" className="surface space-y-4 p-4 sm:p-6">
          <h2 id="name-heading" className="text-lg font-bold">Name</h2>
          <ActionForm action={updateName} resetOnSuccess={false} success="Gespeichert." className="grid gap-3">
            <Label htmlFor="name" className="sr-only">Name</Label>
            <Input id="name" name="name" required maxLength={100} defaultValue={me.name} autoComplete="name" />
            <Button type="submit" className="justify-self-start">Speichern</Button>
          </ActionForm>
        </section>

        <section aria-labelledby="password-heading" className="surface space-y-4 p-4 sm:p-6">
          <div className="space-y-1">
            <h2 id="password-heading" className="text-lg font-bold">Passwort</h2>
            <p className="text-sm text-pretty text-muted-foreground">Danach bist du auf deinen anderen Geräten abgemeldet.</p>
          </div>
          <ActionForm action={changeOwnPassword} success="Dein Passwort ist geändert." className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="currentPassword">Aktuelles Passwort</Label>
              <PasswordInput id="currentPassword" name="currentPassword" required autoComplete="current-password" />
              <Link href="/passwort-vergessen" className="inline-flex min-h-11 items-center justify-self-start text-sm font-semibold text-primary underline">
                Passwort vergessen?
              </Link>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="newPassword">Neues Passwort</Label>
              <PasswordInput id="newPassword" name="newPassword" required minLength={8} maxLength={128} autoComplete="new-password" aria-describedby="newPassword-hint" />
              <p id="newPassword-hint" className="text-sm text-muted-foreground">Mindestens 8 Zeichen.</p>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="repeat">Noch einmal</Label>
              <PasswordInput id="repeat" name="repeat" required minLength={8} maxLength={128} autoComplete="new-password" />
            </div>
            <Button type="submit" className="justify-self-start">Passwort ändern</Button>
          </ActionForm>
        </section>
      </div>
    </main>
  );
}
