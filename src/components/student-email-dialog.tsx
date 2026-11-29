"use client";

import { Mail } from "lucide-react";
import { useState } from "react";
import { changeStudentEmail } from "@/app/(app)/trainer/actions";
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Icon button + dialog to change the address a student logs in with. */
export function StudentEmailDialog({ student }: { student: { id: string; name: string; email: string } }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="icon" aria-label={`E-Mail von ${student.name} ändern`} />}>
        <Mail aria-hidden />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>E-Mail von {student.name}</DialogTitle>
          <DialogDescription>Damit meldet sich {student.name} ab sofort an. Das Passwort bleibt gleich.</DialogDescription>
        </DialogHeader>
        <ActionForm action={changeStudentEmail.bind(null, student.id)} onSuccess={() => setOpen(false)} resetOnSuccess={false} className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor={`email-${student.id}`}>E-Mail</Label>
            <Input id={`email-${student.id}`} name="email" type="email" required defaultValue={student.email} />
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Abbrechen</DialogClose>
            <Button type="submit">Speichern</Button>
          </DialogFooter>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
