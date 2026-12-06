import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import { isSameOrigin, readPayload } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import { createNotification } from "@/lib/notifications";
import { setPostFavorite } from "@/lib/posts";
import { postApiMessage } from "@/lib/posts-messages";
import { rateLimit } from "@/lib/rate-limit";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const locale = await getLocale();

  if (!UUID_PATTERN.test(id)) {
    return fail(
      400,
      "BAD_REQUEST",
      postApiMessage(locale, "invalidPostId"),
    );
  }
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", postApiMessage(locale, "badOrigin"));
  }

  const user = await getSessionUser();
  if (!user) {
    return fail(401, "UNAUTHORIZED", postApiMessage(locale, "loginRequired"));
  }

  const limited = rateLimit(`post-favorite:${user.id}`, 120, 60 * 60 * 1000);
  if (!limited.ok) {
    return fail(
      429,
      "RATE_LIMITED",
      postApiMessage(locale, "actionRateLimited"),
    );
  }

  const payload = await readPayload(request);
  if (payload.action !== "add" && payload.action !== "remove") {
    return fail(
      400,
      "BAD_REQUEST",
      postApiMessage(locale, "favoriteActionInvalid"),
    );
  }

  const [post] = await db
    .select({ id: posts.id, authorId: posts.authorId })
    .from(posts)
    .where(and(eq(posts.id, id), eq(posts.status, "visible")))
    .limit(1);

  if (!post) {
    return fail(404, "NOT_FOUND", postApiMessage(locale, "postNotFound"));
  }

  const result = await setPostFavorite(id, user.id, payload.action === "add");

  if (payload.action === "add" && result.changed) {
    try {
      await createNotification({
        userId: post.authorId,
        type: "post_favorite",
        actorId: user.id,
        targetType: "post",
        targetId: id,
        params: { postId: id },
      });
    } catch (error) {
      console.error("[api/post-favorite] 通知创建失败", error);
    }
  }

  return ok(result);
}
