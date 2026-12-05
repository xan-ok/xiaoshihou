import { fail, ok } from "@/lib/api/response";
import { isSameOrigin, redirectTo, wantsJson } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { softDeletePostComment } from "@/lib/posts";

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

  const result = await softDeletePostComment(id, user.id);
  const postPath = result.postId ? `/plaza/${result.postId}` : "/plaza";

  if (result.status === "not_found") {
    return wantsJson(request)
      ? fail(404, "NOT_FOUND", "评论不存在或已删除")
      : redirectTo(request, `${postPath}?commentError=notfound#comments`);
  }

  if (result.status === "forbidden") {
    return wantsJson(request)
      ? fail(403, "FORBIDDEN", "只能删除自己的评论")
      : redirectTo(request, `${postPath}?commentError=forbidden#comments`);
  }

  if (wantsJson(request)) {
    return ok({ deleted: true });
  }

  return redirectTo(request, `${postPath}?commentNotice=deleted#comments`);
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
