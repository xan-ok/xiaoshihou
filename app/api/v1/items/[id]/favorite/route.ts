import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { items } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import { isSameOrigin, readPayload } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { setItemFavorite } from "@/lib/favorites";
import { rateLimit } from "@/lib/rate-limit";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!UUID_PATTERN.test(id)) {
    return fail(400, "BAD_REQUEST", "条目 ID 格式不合法");
  }

  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  const user = await getSessionUser();
  if (!user) {
    return fail(401, "UNAUTHORIZED", "请先登录");
  }

  const limited = rateLimit(`favorite:${user.id}`, 120, 60 * 60 * 1000);
  if (!limited.ok) {
    return fail(429, "RATE_LIMITED", "操作过于频繁，请稍后再试");
  }

  const payload = await readPayload(request);
  if (payload.action !== "add" && payload.action !== "remove") {
    return fail(400, "BAD_REQUEST", "收藏操作不合法");
  }

  const [item] = await db
    .select({ id: items.id })
    .from(items)
    .where(
      and(
        eq(items.id, id),
        eq(items.status, "published"),
        isNull(items.mergedIntoId),
      ),
    )
    .limit(1);

  if (!item) {
    return fail(404, "NOT_FOUND", "条目不存在");
  }

  const favorited = await setItemFavorite(
    id,
    user.id,
    payload.action === "add",
  );

  return ok({ favorited });
}
