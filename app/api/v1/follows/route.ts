import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { items } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import { isSameOrigin, readPayload } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import {
  isFollowTargetType,
  normalizeFollowKey,
  setFollow,
} from "@/lib/follows";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  const user = await getSessionUser();
  if (!user) {
    return fail(401, "UNAUTHORIZED", "请先登录");
  }

  const limited = rateLimit(`follow:${user.id}`, 120, 60 * 60 * 1000);
  if (!limited.ok) {
    return fail(429, "RATE_LIMITED", "操作过于频繁，请稍后再试");
  }

  const payload = await readPayload(request);
  if (payload.action !== "add" && payload.action !== "remove") {
    return fail(400, "BAD_REQUEST", "追更操作不合法");
  }

  const targetType = payload.targetType;
  if (!isFollowTargetType(targetType)) {
    return fail(400, "BAD_REQUEST", "追更对象不合法");
  }

  const targetKey = normalizeFollowKey(targetType, payload.targetKey ?? "");
  if (!targetKey) {
    return fail(400, "BAD_REQUEST", "追更对象不合法");
  }

  if (targetType === "item") {
    const [item] = await db
      .select({ id: items.id })
      .from(items)
      .where(
        and(
          eq(items.id, targetKey),
          eq(items.status, "published"),
          isNull(items.mergedIntoId),
        ),
      )
      .limit(1);

    if (!item) {
      return fail(404, "NOT_FOUND", "追更对象不存在");
    }
  }

  const following = await setFollow(
    user.id,
    targetType,
    targetKey,
    payload.action === "add",
  );

  return ok({ following, targetType, targetKey });
}
