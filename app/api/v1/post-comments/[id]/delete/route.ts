import { fail, ok } from "@/lib/api/response";
import { isSameOrigin, redirectTo, wantsJson } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import { softDeletePostComment } from "@/lib/posts";
import { postApiMessage } from "@/lib/posts-messages";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function handleDelete(request: Request, id: string) {
  const locale = await getLocale();

  if (!UUID_PATTERN.test(id)) {
    return fail(
      400,
      "BAD_REQUEST",
      postApiMessage(locale, "invalidCommentId"),
    );
  }

  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", postApiMessage(locale, "badOrigin"));
  }

  const user = await getSessionUser();
  if (!user) {
    return wantsJson(request)
      ? fail(401, "UNAUTHORIZED", postApiMessage(locale, "loginRequired"))
      : redirectTo(
          request,
          `/${locale}/login?next=${encodeURIComponent(`/${locale}/plaza`)}`,
        );
  }

  const result = await softDeletePostComment(id, user.id);
  const postPath = result.postId
    ? `/${locale}/plaza/${result.postId}`
    : `/${locale}/plaza`;

  if (result.status === "not_found") {
    return wantsJson(request)
      ? fail(
          404,
          "NOT_FOUND",
          postApiMessage(locale, "commentNotFoundOrDeleted"),
        )
      : redirectTo(request, `${postPath}?commentError=notfound#comments`);
  }

  if (result.status === "forbidden") {
    return wantsJson(request)
      ? fail(
          403,
          "FORBIDDEN",
          postApiMessage(locale, "deleteCommentForbidden"),
        )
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
