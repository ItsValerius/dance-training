/** Errors and their `cause`s, outermost first (bounded, in case of a cycle). */
const chain = (e: unknown) => {
  const out: unknown[] = [];
  for (let c = e; c && out.length < 6; c = (c as { cause?: unknown }).cause) out.push(c);
  return out;
};

/**
 * Next aborts background prerenders (partial prefetching) once their static part is done; a session query still
 * in flight then rejects with this digest. Next handles it, so it is not worth an error log.
 */
export const isAbortedPrerender = (e: unknown) => chain(e).some((c) => (c as { digest?: unknown }).digest === "HANGING_PROMISE_REJECTION");

/** Drizzle puts query parameters (session tokens, emails) into error messages as "params: …"; keep them out of logs. */
export const redact = (text: string) => text.replace(/params: [^\n]*/g, "params: [redacted]");

/** One loggable line for an error and its causes, without query parameters. */
export const describe = (e: unknown) =>
  chain(e)
    .map((c) => (c instanceof Error ? `${c.name}: ${redact(c.message)}` : redact(String(c))))
    .join(" ← ");
