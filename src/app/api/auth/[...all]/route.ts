import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { describe } from "@/lib/log-safety";

const { GET: get, POST: post } = toNextJsHandler(auth);

// better-auth rethrows unexpected errors here (onAPIError.throw) instead of console.error-ing them raw with the
// query params (emails, session tokens); log them redacted and answer like it would have.
const safe = (handler: (req: Request) => Promise<Response>) => async (req: Request) => {
  try {
    return await handler(req);
  } catch (e) {
    console.error(`[auth] ${new URL(req.url).pathname}: ${describe(e)}`);
    return new Response(null, { status: 500, statusText: "Internal Server Error" });
  }
};

export const GET = safe(get);
export const POST = safe(post);
