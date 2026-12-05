import { fail, ok } from "@/lib/api/response";
import { isSameOrigin, redirectTo, wantsJson } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import { postApiMessage } from "@/lib/posts-messages";
import { softDeletePost } from "@/lib/posts";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function handleDelete(request: Request, id: string) {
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
    return wantsJson(request)
      ? fail(401, "UNAUTHORIZED", postApiMessage(locale, "loginRequired"))
      : redirectTo(
          request,
          `/${locale}/login?next=${encodeURIComponent(
            `/${locale}/plaza/${id}`,
          )}`,
        );
  }

  const result = await softDeletePost(id, user.id);

  if (result === "not_found") {
    return wantsJson(request)
      ? fail(
          404,
          "NOT_FOUND",
          postApiMessage(locale, "postNotFoundOrDeleted"),
        )
      : redirectTo(request, `/${locale}/plaza?postDeleted=missing`);
  }

  if (result === "forbidden") {
    return wantsJson(request)
      ? fail(
          403,
          "FORBIDDEN",
          postApiMessage(locale, "deletePostForbidden"),
        )
      : redirectTo(
          request,
          `/${locale}/plaza/${id}?postDeleteError=forbidden`,
        );
  }

  if (wantsJson(request)) {
    return ok({ deleted: true });
  }

  return redirectTo(request, `/${locale}/plaza?postDeleted=1`);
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
