import { eq } from "drizzle-orm";
import { db } from "@/db";
import { comments } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import { isSameOrigin, readPayload } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { adjustCommentCount } from "@/lib/comments";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function requireAdmin(request: Request) {
  if (!isSameOrigin(request)) return null;

  const user = await getSessionUser();
  if (!user || user.role !== "admin") return null;

  return user;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) {
    return fail(400, "BAD_REQUEST", "评论 ID 格式不合法");
  }

  if (!(await requireAdmin(request))) {
    return fail(403, "FORBIDDEN", "需要管理员权限");
  }

  const payload = await readPayload(request);
  const status = payload.status;

  if (status !== "hidden" && status !== "visible") {
    return fail(400, "BAD_REQUEST", "status 仅支持 hidden 或 visible");
  }

  const [comment] = await db
    .select({
      id: comments.id,
      itemId: comments.itemId,
      status: comments.status,
    })
    .from(comments)
    .where(eq(comments.id, id))
    .limit(1);

  if (!comment) {
    return fail(404, "NOT_FOUND", "评论不存在");
  }

  if (comment.status === "deleted") {
    return fail(409, "CONFLICT", "已删除的评论不能恢复");
  }

  if (comment.status !== status) {
    await db.update(comments).set({ status }).where(eq(comments.id, id));

    if (comment.status === "visible" && status === "hidden") {
      await adjustCommentCount(comment.itemId, -1);
    } else if (comment.status === "hidden" && status === "visible") {
      await adjustCommentCount(comment.itemId, 1);
    }
  }

  return ok({ id, status });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) {
    return fail(400, "BAD_REQUEST", "评论 ID 格式不合法");
  }

  if (!(await requireAdmin(request))) {
    return fail(403, "FORBIDDEN", "需要管理员权限");
  }

  const [comment] = await db
    .select({
      id: comments.id,
      itemId: comments.itemId,
      status: comments.status,
    })
    .from(comments)
    .where(eq(comments.id, id))
    .limit(1);

  if (!comment) {
    return fail(404, "NOT_FOUND", "评论不存在");
  }

  if (comment.status === "deleted") {
    return ok({ id, status: "deleted" });
  }

  await db.update(comments).set({ status: "deleted" }).where(eq(comments.id, id));

  if (comment.status === "visible") {
    await adjustCommentCount(comment.itemId, -1);
  }

  return ok({ id, status: "deleted" });
}
