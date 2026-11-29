import { DatePicker } from "@/components/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Title + due date, shared by create, edit and duplicate. `id` keeps label ids unique when several forms share a page.
 * `copyOf`: the due date of the plan being duplicated; the copy defaults to a week after it.
 */
export function PlanFields({ id = "plan", defaults, copyOf }: { id?: string; defaults?: { title: string; dueDate?: string }; copyOf?: string }) {
  return (
    <>
      <div className="grid gap-1.5">
        <Label htmlFor={`${id}-title`}>Titel</Label>
        <Input
          id={`${id}-title`}
          name="title"
          required
          maxLength={200}
          defaultValue={defaults?.title}
          // a copy usually gets a new name ("Woche 4"): select the old one so typing replaces it. Only on the first
          // focus: Chrome keeps a later select() through the click, so fixing a typo would replace the whole title
          onFocus={
            copyOf
              ? (e) => {
                  if (e.currentTarget.dataset.picked) return;
                  e.currentTarget.dataset.picked = "1";
                  e.currentTarget.select();
                }
              : undefined
          }
        />
      </div>
      <div className="grid gap-1.5">
        <Label id={`${id}-due`}>Fällig am</Label>
        <DatePicker name="dueDate" labelledBy={`${id}-due`} defaultValue={defaults?.dueDate} defaultInDays={7} from={copyOf} allowPast={!!defaults?.dueDate} />
      </div>
    </>
  );
}
