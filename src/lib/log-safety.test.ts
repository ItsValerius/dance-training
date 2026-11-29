import assert from "node:assert/strict";
import { test } from "node:test";
import { describe, isAbortedPrerender, redact } from "./log-safety.ts";

test("redact drops query params", () => {
  assert.equal(redact('Failed query: select 1 where token = ?\nparams: fuYuZ5af1at3'), "Failed query: select 1 where token = ?\nparams: [redacted]");
});

test("describe keeps the chain but not the token", () => {
  const db = new Error("Failed query: select … where token = ?\nparams: secret-token", { cause: new Error("Server returned HTTP status 401") });
  const top = new Error("Failed to get session", { cause: db });
  const line = describe(top);
  assert.ok(!line.includes("secret-token"));
  assert.match(line, /Failed to get session ← Error: Failed query[^]*params: \[redacted\] ← Error: Server returned HTTP status 401/);
});

test("isAbortedPrerender looks through causes", () => {
  const aborted = Object.assign(new Error("During prerendering, fetch() rejects…"), { digest: "HANGING_PROMISE_REJECTION" });
  assert.equal(isAbortedPrerender(new Error("x", { cause: new Error("y", { cause: aborted }) })), true);
  assert.equal(isAbortedPrerender(new Error("Server returned HTTP status 401")), false);
});
