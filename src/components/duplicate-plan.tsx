"use client";

import { Copy } from "lucide-react";
import { duplicatePlan } from "@/app/(app)/trainer/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { PlanFields } from "@/components/plan-fields";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

/** "Duplizieren" button + dialog for a new title and due date; the action redirects to the copy. */
export function DuplicatePlan({ plan }: { plan: { id: string; title: string; dueDate: string } }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="ghost" size="icon" aria-label={`„${plan.title}“ duplizieren`} title="Duplizieren" />}>
        <Copy aria-hidden />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>„{plan.title}“ duplizieren</DialogTitle>
          <DialogDescription>
            Mit Übungen und Zuweisungen, ohne Fortschritt. Das Original ist fällig am{" "}
            {new Date(`${plan.dueDate}T12:00:00`).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "long" })}.
          </DialogDescription>
        </DialogHeader>
        <ActionForm action={duplicatePlan.bind(null, plan.id)} className="grid gap-3">
          <PlanFields id={`copy-${plan.id}`} defaults={{ title: plan.title }} copyOf={plan.dueDate} />
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Abbrechen</DialogClose>
            <SubmitButton>Kopie anlegen</SubmitButton>
          </DialogFooter>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
