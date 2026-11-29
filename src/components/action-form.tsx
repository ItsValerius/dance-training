"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState } from "react";

/** `field`: name of the input the error is about; it gets marked invalid and focused. */
export type ActionResult = { error?: string; field?: string; ok?: number } | undefined;

/** Form bound to a server action; shows the returned error until the next edit, keeps input on error, resets on success. */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = true,
  onSuccess,
  success,
}: {
  action: (prev: ActionResult, data: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
  /** shown after a successful submit, for forms that stay on screen */
  success?: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  // hides the error and the success note once the form is edited again, so neither talks about stale input
  const [edited, setEdited] = useState(false);
  const errorId = useId();
  const showError = state?.error && !edited;

  // mark the field the error is about (brick border via aria-invalid) and put the cursor there
  useEffect(() => {
    const field = showError && state.field ? ref.current?.elements.namedItem(state.field) : null;
    if (!(field instanceof HTMLInputElement)) return;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", [field.getAttribute("aria-describedby"), errorId].filter(Boolean).join(" "));
    field.focus();
    return () => {
      field.removeAttribute("aria-invalid");
      const rest = (field.getAttribute("aria-describedby") ?? "").replace(errorId, "").trim();
      if (rest) field.setAttribute("aria-describedby", rest);
      else field.removeAttribute("aria-describedby");
    };
  }, [showError, state, errorId]);

  useEffect(() => {
    if (!state?.ok) return;
    if (resetOnSuccess) ref.current?.reset();
    onSuccess?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per success, not when the callback identity changes
  }, [state?.ok]);

  return (
    <form
      ref={ref}
      className={className}
      // not `action=`: React 19 clears `action` forms after every submit, which wipes input on errors
      onInput={() => setEdited(true)}
      onSubmit={(e) => {
        e.preventDefault();
        setEdited(false);
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      <fieldset disabled={pending} className="contents">{children}</fieldset>
      {showError && <p id={errorId} role="alert" className="text-sm text-destructive">{state.error}</p>}
      {success && state?.ok && !pending && !edited && <p role="status" className="text-sm font-semibold">{success}</p>}
    </form>
  );
}
