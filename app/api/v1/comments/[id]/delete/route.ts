import { eq } from "drizzle-orm";
import { db } from "@/db";
import { comments } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import { isSameOrigin, redirectTo, wantsJson } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { softDeleteComment } from "@/lib/comments";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function handleDelete(request: Request, id: string) {
  if (!UUID_PATTERN.test(id)) {
    return fail(400, "BAD_REQUEST", "评论 ID 格式不合法");
  }

  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  const user = await getSessionUser();
  if (!user) {
    return wantsJson(request)
      ? fail(401, "UNAUTHORIZED", "请先登录")
      : redirectTo(request, "/login");
  }

  const [comment] = await db
    .select({
      id: comments.id,
      itemId: comments.itemId,
      userId: comments.userId,
      status: comments.status,
    })
    .from(comments)
    .where(eq(comments.id, id))
    .limit(1);

  if (!comment || comment.status === "deleted") {
    return fail(404, "NOT_FOUND", "评论不存在");
  }

  if (comment.userId !== user.id && user.role !== "admin") {
    return fail(403, "FORBIDDEN", "只能删除自己的评论");
  }

  await softDeleteComment(id);

  if (wantsJson(request)) {
    return ok({ deleted: true });
  }

  return redirectTo(
    request,
    `/item/${comment.itemId}?commentNotice=deleted#comments`,
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return handleDelete(request, id);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return handleDelete(request, id);
}
