"use client";

import { useEffect, useRef, useState } from "react";
import { de } from "react-day-picker/locale";
import { cn } from "cn";
import { useFieldError } from "@/components/action-form";
import { Calendar } from "@/components/ui/calendar";

// The form posts and the DB stores "YYYY-MM-DD"; the calendar works with local Dates at midnight.
const toDate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const relative = (days: number) =>
  days === 0 ? "heute" : days === 1 ? "morgen" : days === -1 ? "gestern" : days > 0 ? `in ${days} Tagen` : `vor ${-days} Tagen`;
const today = () => {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
};

/**
 * Default due date (YYYY-MM-DD) for a new plan: `days` after `from` (a copied plan's due date), or after `now` when
 * there is no `from` or that day is already over, so a copy of an old plan isn't expired on creation.
 */
export function defaultDue(days: number, now: Date, from?: string) {
  const after = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const next = from ? after(toDate(from)) : null;
  return toIso(next && next >= start ? next : after(start));
}

/**
 * Always-open calendar in the app's look instead of the browser's date input (which differs per OS). Picking the
 * date is the main job of the dialogs that use it, so it isn't hidden behind a field. Posts `name` as YYYY-MM-DD;
 * `labelledBy` is the id of the visible label. Without `defaultValue` (a new plan) it starts `defaultInDays` after
 * `from` (a copied plan's due date) or after today, never in the past. Past days need `allowPast` (editing): a plan
 * due in the past is expired at once, so new plans can't pick them and an edit says so.
 */
export function DatePicker({
  name,
  labelledBy,
  defaultValue,
  defaultInDays,
  from,
  allowPast = false,
}: {
  name: string;
  labelledBy: string;
  defaultValue?: string;
  defaultInDays?: number;
  from?: string;
  allowPast?: boolean;
}) {
  const [value, setValue] = useState(() => (defaultValue || defaultInDays === undefined ? (defaultValue ?? "") : defaultDue(defaultInDays, new Date(), from)));
  const hidden = useRef<HTMLInputElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const fieldError = useFieldError(name);
  const selected = value ? toDate(value) : undefined;
  const days = selected ? Math.round((selected.getTime() - today().getTime()) / 86_400_000) : 0;

  // the action blamed the date: put focus on a day, so the keyboard and screen reader land where the problem is
  useEffect(() => {
    if (!fieldError) return;
    // one selector at a time: a comma list would return whichever matches first in the document, not the first listed
    const pick = (s: string) => card.current?.querySelector<HTMLElement>(s);
    (pick("[data-selected-single=true]") ?? pick(".rdp-today button:not(:disabled)") ?? pick("td:not([data-disabled]) button"))?.focus();
  }, [fieldError]);

  return (
    <div role="group" aria-labelledby={labelledBy} aria-describedby={fieldError?.errorId} className="grid gap-2">
      <input ref={hidden} type="hidden" name={name} value={value} />
      <p aria-live="polite" className={value ? "font-semibold" : "text-muted-foreground"}>
        {selected ? selected.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Wähle einen Tag."}
        {selected && <span className="font-normal text-muted-foreground"> · {relative(days)}</span>}
      </p>
      {days < 0 && <p className="text-sm text-muted-foreground">Liegt in der Vergangenheit: der Plan ist dann sofort abgelaufen.</p>}
      {/* above the calendar: below it the sticky dialog footer would cover it on a phone */}
      {fieldError && <p id={fieldError.errorId} role="alert" className="text-sm text-destructive">{fieldError.error}</p>}
      <div ref={card} className={cn("rounded-xl border bg-card", fieldError && "border-destructive ring-3 ring-destructive/20")}>
        <Calendar
          mode="single"
          locale={de}
          selected={selected}
          defaultMonth={selected}
          disabled={allowPast ? undefined : { before: today() }}
          // no paging into months where every day is disabled
          startMonth={allowPast ? undefined : today()}
          // always 6 rows: a 5-row month made the centred dialog shrink and the arrows jump under the pointer
          fixedWeeks
          onSelect={(d) => {
            if (!d) return; // a second tap on the selected day keeps it; the field is required
            setValue(toIso(d));
            // a picked day counts as an edit, so ActionForm drops a stale "Fälligkeitsdatum fehlt"
            hidden.current?.dispatchEvent(new Event("input", { bubbles: true }));
          }}
          // as wide as the fields above: days stretch sideways but stay 44px tall (shadcn's are 28px squares)
          classNames={{ root: "w-full" }}
          className="bg-transparent [--cell-size:--spacing(11)] max-sm:p-0 [&_td]:aspect-auto [&_td_button]:aspect-auto [&_td_button]:h-(--cell-size) [&_td_button]:min-w-0"
        />
      </div>
    </div>
  );
}
