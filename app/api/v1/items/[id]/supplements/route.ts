import { eq } from "drizzle-orm";
import { db } from "@/db";
import { items, supplements } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import {
  formError,
  formRateLimited,
  isSameOrigin,
  readPayload,
  redirectTo,
  wantsJson,
} from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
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
    return redirectTo(request, `/login?next=/item/${id}`);
  }

  const limited = rateLimit(`supplement:${user.id}`, 20, 60 * 60 * 1000);
  if (!limited.ok) {
    return formRateLimited(request, `/item/${id}`, limited.retryAfterSeconds);
  }

  const payload = await readPayload(request);
  const content = (payload.content ?? "").trim();

  if (content.length < 1 || content.length > 1000) {
    return formError(request, `/item/${id}`, "补充内容需为 1–1000 字");
  }

  const [item] = await db
    .select({ id: items.id, mergedIntoId: items.mergedIntoId })
    .from(items)
    .where(eq(items.id, id))
    .limit(1);

  if (!item || item.mergedIntoId) {
    return fail(404, "NOT_FOUND", "条目不存在");
  }

  const [created] = await db
    .insert(supplements)
    .values({ itemId: id, userId: user.id, content })
    .returning({ id: supplements.id });

  if (wantsJson(request)) {
    return ok({ id: created.id });
  }

  return redirectTo(request, `/item/${id}#supplements`);
}
