import { isSameOrigin, redirectTo, wantsJson } from "@/lib/auth/http";
import { destroySession } from "@/lib/auth/session";
import { fail, ok } from "@/lib/api/response";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  await destroySession();

  if (wantsJson(request)) return ok({ loggedOut: true });

  return redirectTo(request, "/");
}
