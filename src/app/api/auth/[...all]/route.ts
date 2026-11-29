import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { describe } from "@/lib/log-safety";

const { GET: get, POST: post } = toNextJsHandler(auth);

// better-auth rethrows unexpected errors here (onAPIError.throw) instead of console.error-ing them raw with the
// query params (emails, session tokens); log them redacted and answer like it would have.
// With `throw`, better-auth no longer logs at all, so a 500 it built itself (e.g. FAILED_TO_GET_SESSION) is logged here too.
const safe = (handler: (req: Request) => Promise<Response>) => async (req: Request) => {
  const path = new URL(req.url).pathname;
  try {
    const res = await handler(req);
    if (res.status >= 500) console.error(`[auth] ${path}: ${res.status}`);
    return res;
  } catch (e) {
    console.error(`[auth] ${path}: ${describe(e)}`);
    return new Response(null, { status: 500, statusText: "Internal Server Error" });
  }
};

export const GET = safe(get);
export const POST = safe(post);
