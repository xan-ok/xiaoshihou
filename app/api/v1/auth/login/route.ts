import { sql } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import {
  formError,
  formRateLimited,
  isSameOrigin,
  readPayload,
  redirectTo,
  wantsJson,
} from "@/lib/auth/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { fail, ok } from "@/lib/api/response";

function safeNext(value: string | undefined) {
  if (!value) return "/";
  return value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  const limited = rateLimit(
    `login:${clientIp(request)}`,
    10,
    10 * 60 * 1000,
  );
  if (!limited.ok) {
    return formRateLimited(request, "/login", limited.retryAfterSeconds);
  }

  const payload = await readPayload(request);
  const username = payload.username?.trim() ?? "";
  const password = payload.password ?? "";
  const next = safeNext(payload.next);

  const [user] = await db
    .select({
      id: users.id,
      username: users.username,
      passwordHash: users.passwordHash,
      bannedAt: users.bannedAt,
      deletedAt: users.deletedAt,
    })
    .from(users)
    .where(sql`lower(${users.username}) = lower(${username})`)
    .limit(1);

  const valid = user
    ? await verifyPassword(password, user.passwordHash)
    : false;

  if (!user || !valid) {
    return formError(request, "/login", "用户名或密码不正确");
  }

  if (user.deletedAt) {
    return formError(request, "/login", "用户名或密码不正确");
  }

  if (user.bannedAt) {
    return formError(
      request,
      "/login",
      "该账号已被封禁，如有疑问请联系管理员",
    );
  }

  await createSession(user.id, {
    ip: clientIp(request),
    userAgent: request.headers.get("user-agent") ?? undefined,
  });

  if (wantsJson(request)) {
    return ok({ user: { id: user.id, username: user.username } });
  }

  return redirectTo(request, next);
}
