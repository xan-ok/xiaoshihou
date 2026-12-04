import { fail, ok } from "@/lib/api/response";
import { isSameOrigin, readPayload } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { softDeleteComment, updateCommentStatus } from "@/lib/comments";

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

  const result = await updateCommentStatus(id, status);
  if (result === "not_found") {
    return fail(404, "NOT_FOUND", "评论不存在");
  }
  if (result === "deleted") {
    return fail(409, "CONFLICT", "已删除的评论不能恢复");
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

  const result = await softDeleteComment(id);
  if (result === "not_found") {
    return fail(404, "NOT_FOUND", "评论不存在");
  }

  return ok({ id, status: "deleted" });
}
