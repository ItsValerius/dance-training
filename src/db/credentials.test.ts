import assert from "node:assert/strict";
import { test } from "node:test";
import { pickDbCredentials } from "./credentials.ts";

const turso = { TURSO_DATABASE_URL: "libsql://prod", TURSO_AUTH_TOKEN: "new" };
const copied = { DATABASE_URL: "libsql://prod", DATABASE_AUTH_TOKEN: "old" };

test("on Vercel the integration's pair wins", () => {
  assert.deepEqual(pickDbCredentials({ VERCEL: "1", ...turso, ...copied }), { url: "libsql://prod", authToken: "new" });
});

test("locally, pulled integration vars never point dev at production", () => {
  assert.deepEqual(pickDbCredentials({ ...turso, DATABASE_URL: "file:local.db" }), { url: "file:local.db", authToken: undefined });
});

test("nothing set: the local file", () => {
  assert.deepEqual(pickDbCredentials({}), { url: "file:local.db", authToken: undefined });
});
