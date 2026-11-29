"use client";

import { useState } from "react";
import { de } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";

// The form posts and the DB stores "YYYY-MM-DD"; the calendar works with local Dates at midnight.
const toDate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 * Always-open calendar in the app's look instead of the browser's date input (which differs per OS). Picking the
 * date is the main job of the dialogs that use it, so it isn't hidden behind a field. Posts `name` as YYYY-MM-DD;
 * `labelledBy` is the id of the visible label.
 */
export function DatePicker({ name, labelledBy, defaultValue }: { name: string; labelledBy: string; defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const selected = value ? toDate(value) : undefined;

  return (
    <div role="group" aria-labelledby={labelledBy} className="grid gap-2">
      <input type="hidden" name={name} value={value} />
      <p aria-live="polite" className={value ? "font-semibold" : "text-muted-foreground"}>
        {selected ? selected.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Wähle einen Tag."}
      </p>
      <div className="rounded-xl border bg-card">
        <Calendar
          mode="single"
          locale={de}
          selected={selected}
          defaultMonth={selected}
          onSelect={(d) => d && setValue(toIso(d))} // a second tap on the selected day keeps it; the field is required
          // as wide as the fields above: days stretch sideways but stay 44px tall (shadcn's are 28px squares)
          classNames={{ root: "w-full" }}
          className="bg-transparent [--cell-size:--spacing(11)] max-sm:p-0 [&_td]:aspect-auto [&_td_button]:aspect-auto [&_td_button]:h-(--cell-size) [&_td_button]:min-w-0"
        />
      </div>
    </div>
  );
}
