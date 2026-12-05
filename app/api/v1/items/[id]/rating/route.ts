import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { items } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import { isSameOrigin } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { rateItem } from "@/lib/ratings";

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

  const limited = rateLimit(`rating:${user.id}`, 60, 60 * 60 * 1000);
  if (!limited.ok) {
    return fail(429, "RATE_LIMITED", "操作过于频繁，请稍后再试");
  }

  const contentType = request.headers.get("content-type") ?? "";
  let rawScore: unknown;

  if (contentType.includes("application/json")) {
    const body = (await request.json()) as { score?: unknown };
    rawScore = body.score;
  } else {
    const formData = await request.formData();
    rawScore = formData.get("score");
  }

  const score = Number(rawScore);

  if (!Number.isInteger(score) || score < 1 || score > 10) {
    return fail(400, "BAD_REQUEST", "评分需为 1–10 的整数");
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

  const summary = await rateItem(id, user.id, score);

  return ok({ ...summary, userScore: score });
}
