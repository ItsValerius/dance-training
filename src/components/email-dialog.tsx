"use client";

import { Mail } from "lucide-react";
import { useState } from "react";
import { ActionForm, type ActionResult } from "@/components/action-form";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Icon button + dialog to change the address someone logs in with; `own` = your own account, confirmed with your password. */
export function EmailDialog({
  action,
  person,
  own = false,
}: {
  action: (prev: ActionResult, data: FormData) => Promise<ActionResult>;
  person: { id: string; name: string; email: string };
  own?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="icon" aria-label={own ? "Deine E-Mail ändern" : `E-Mail von ${person.name} ändern`} />}>
        <Mail aria-hidden />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{own ? "Deine E-Mail" : `E-Mail von ${person.name}`}</DialogTitle>
          <DialogDescription>{own ? "Damit meldest du dich ab sofort an." : `Damit meldet sich ${person.name} ab sofort an.`} Das Passwort bleibt gleich.</DialogDescription>
        </DialogHeader>
        <ActionForm action={action} onSuccess={() => setOpen(false)} resetOnSuccess={false} className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor={`email-${person.id}`}>E-Mail</Label>
            <Input id={`email-${person.id}`} name="email" type="email" required defaultValue={person.email} />
          </div>
          {own && (
            <div className="grid gap-1.5">
              <Label htmlFor="emailPassword">Dein Passwort</Label>
              <PasswordInput id="emailPassword" name="password" required autoComplete="current-password" />
            </div>
          )}
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Abbrechen</DialogClose>
            <Button type="submit">Speichern</Button>
          </DialogFooter>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
