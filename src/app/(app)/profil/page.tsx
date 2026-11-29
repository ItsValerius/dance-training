import { changeOwnPassword, updateName } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { AvatarPicker } from "@/components/avatar-picker";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireUser } from "@/lib/auth";

export default async function ProfilePage() {
  const me = await requireUser();

  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 px-4 pt-6 pb-16">
      <h1 className="text-2xl font-extrabold tracking-tight">Profil</h1>

      <section className="surface space-y-4 p-4 sm:p-6">
        <h2 className="text-lg font-bold">Foto</h2>
        <AvatarPicker name={me.name} image={me.image ?? null} />
      </section>

      <section className="surface space-y-4 p-4 sm:p-6">
        <h2 className="text-lg font-bold">Name</h2>
        <ActionForm action={updateName} resetOnSuccess={false} success="Gespeichert." className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" required maxLength={100} defaultValue={me.name} autoComplete="name" />
          </div>
          <Button type="submit" className="justify-self-start">Speichern</Button>
        </ActionForm>
      </section>

      <section className="surface space-y-4 p-4 sm:p-6">
        <div>
          <h2 className="text-lg font-bold">Passwort</h2>
          <p className="text-sm text-muted-foreground">Auf deinen anderen Geräten wirst du danach abgemeldet.</p>
        </div>
        <ActionForm action={changeOwnPassword} success="Dein Passwort ist geändert." className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="currentPassword">Aktuelles Passwort</Label>
            <PasswordInput id="currentPassword" name="currentPassword" required autoComplete="current-password" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="newPassword">Neues Passwort</Label>
            <PasswordInput id="newPassword" name="newPassword" required minLength={8} autoComplete="new-password" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="repeat">Noch einmal</Label>
            <PasswordInput id="repeat" name="repeat" required minLength={8} autoComplete="new-password" />
          </div>
          <Button type="submit" className="justify-self-start">Passwort ändern</Button>
        </ActionForm>
      </section>
    </main>
  );
}
