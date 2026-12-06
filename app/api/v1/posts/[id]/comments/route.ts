import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { fail } from "@/lib/api/response";
import {
  isSameOrigin,
  redirectTo,
  wantsJson,
} from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { hasSensitiveContent } from "@/lib/content-filter";
import { getLocale } from "@/lib/i18n/server";
import type { Locale } from "@/lib/i18n/config";
import { addPostComment } from "@/lib/posts";
import { createNotification } from "@/lib/notifications";
import { postApiMessage } from "@/lib/posts-messages";
import { rateLimit } from "@/lib/rate-limit";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function commentError(
  request: Request,
  locale: Locale,
  postId: string,
  message: string,
) {
  if (wantsJson(request)) return fail(400, "BAD_REQUEST", message);
  return redirectTo(
    request,
    `/${locale}/plaza/${postId}?commentError=${encodeURIComponent(message)}#comments`,
  );
}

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
    if (wantsJson(request)) {
      return fail(401, "UNAUTHORIZED", postApiMessage(locale, "loginRequired"));
    }
    return redirectTo(
      request,
      `/${locale}/login?next=${encodeURIComponent(`/${locale}/plaza/${id}`)}`,
    );
  }

  const limited = rateLimit(`post-comment:${user.id}`, 12, 10 * 60 * 1000);
  if (!limited.ok) {
    return commentError(
      request,
      locale,
      id,
      postApiMessage(locale, "commentRateLimited"),
    );
  }

  if (wantsJson(request)) {
    return fail(400, "BAD_REQUEST", postApiMessage(locale, "commentFormOnly"));
  }

  const [post] = await db
    .select({ id: posts.id, authorId: posts.authorId })
    .from(posts)
    .where(and(eq(posts.id, id), eq(posts.status, "visible")))
    .limit(1);

  if (!post) {
    return fail(404, "NOT_FOUND", postApiMessage(locale, "postNotFound"));
  }

  const formData = await request.formData();
  const content = String(formData.get("content") ?? "").trim();

  if (content.length < 1 || content.length > 1000) {
    return commentError(
      request,
      locale,
      id,
      postApiMessage(locale, "commentLength"),
    );
  }

  if (hasSensitiveContent(content)) {
    return commentError(
      request,
      locale,
      id,
      postApiMessage(locale, "sensitiveContent"),
    );
  }

  const created = await addPostComment(id, user.id, content);

  try {
    await createNotification({
      userId: post.authorId,
      type: "post_comment",
      actorId: user.id,
      targetType: "post",
      targetId: id,
      params: { postId: id, commentId: created.id },
    });
  } catch (error) {
    console.error("[api/post-comments] 通知创建失败", error);
  }

  return redirectTo(request, `/${locale}/plaza/${id}#comments`);
}
