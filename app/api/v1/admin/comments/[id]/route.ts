import { fail, ok } from "@/lib/api/response";
import { isSameOrigin, readPayload } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { softDeleteComment, updateCommentStatus } from "@/lib/comments";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": {
    badId: "评论 ID 格式不合法",
    forbidden: "需要管理员权限",
    invalidStatus: "status 仅支持 hidden 或 visible",
    notFound: "评论不存在",
    deleted: "已删除的评论不能恢复",
  },
  "zh-tw": {
    badId: "評論 ID 格式不合法",
    forbidden: "需要管理員權限",
    invalidStatus: "status 僅支援 hidden 或 visible",
    notFound: "評論不存在",
    deleted: "已刪除的評論不能復原",
  },
  en: {
    badId: "Invalid comment ID format",
    forbidden: "Admin permission required",
    invalidStatus: "status must be hidden or visible",
    notFound: "Comment not found",
    deleted: "Deleted comments cannot be restored",
  },
} as const;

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
  const locale = await getLocale();
  const copy = COPY[locale];
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) {
    return fail(400, "BAD_REQUEST", copy.badId);
  }

  if (!(await requireAdmin(request))) {
    return fail(403, "FORBIDDEN", copy.forbidden);
  }

  const payload = await readPayload(request);
  const status = payload.status;

  if (status !== "hidden" && status !== "visible") {
    return fail(400, "BAD_REQUEST", copy.invalidStatus);
  }

  const result = await updateCommentStatus(id, status);
  if (result === "not_found") {
    return fail(404, "NOT_FOUND", copy.notFound);
  }
  if (result === "deleted") {
    return fail(409, "CONFLICT", copy.deleted);
  }

  return ok({ id, status });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const locale = await getLocale();
  const copy = COPY[locale];
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) {
    return fail(400, "BAD_REQUEST", copy.badId);
  }

  if (!(await requireAdmin(request))) {
    return fail(403, "FORBIDDEN", copy.forbidden);
  }

  const result = await softDeleteComment(id);
  if (result === "not_found") {
    return fail(404, "NOT_FOUND", copy.notFound);
  }

  return ok({ id, status: "deleted" });
}
