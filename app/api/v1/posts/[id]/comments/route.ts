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
import { addPostComment } from "@/lib/posts";
import {
  hasSensitiveContent,
  SENSITIVE_CONTENT_MESSAGE,
} from "@/lib/content-filter";
import { rateLimit } from "@/lib/rate-limit";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function commentError(request: Request, postId: string, message: string) {
  if (wantsJson(request)) return fail(400, "BAD_REQUEST", message);
  return redirectTo(
    request,
    `/plaza/${postId}?commentError=${encodeURIComponent(message)}#comments`,
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!UUID_PATTERN.test(id)) {
    return fail(400, "BAD_REQUEST", "帖子 ID 格式不合法");
  }
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  const user = await getSessionUser();
  if (!user) {
    if (wantsJson(request)) return fail(401, "UNAUTHORIZED", "请先登录");
    return redirectTo(request, `/login?next=/plaza/${id}`);
  }

  const limited = rateLimit(`post-comment:${user.id}`, 12, 10 * 60 * 1000);
  if (!limited.ok) {
    return commentError(request, id, "评论过于频繁，请稍后再试");
  }

  if (wantsJson(request)) {
    return fail(400, "BAD_REQUEST", "评论暂仅支持表单提交");
  }

  const [post] = await db
    .select({ id: posts.id })
    .from(posts)
    .where(and(eq(posts.id, id), eq(posts.status, "visible")))
    .limit(1);

  if (!post) return fail(404, "NOT_FOUND", "帖子不存在");

  const formData = await request.formData();
  const content = String(formData.get("content") ?? "").trim();

  if (content.length < 1 || content.length > 1000) {
    return commentError(request, id, "评论长度需为 1–1000 字");
  }

  if (hasSensitiveContent(content)) {
    return commentError(request, id, SENSITIVE_CONTENT_MESSAGE);
  }

  await addPostComment(id, user.id, content);
  return redirectTo(request, `/plaza/${id}#comments`);
}
