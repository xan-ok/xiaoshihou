import { db } from "@/db";
import { postImages, posts } from "@/db/schema";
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
import { postApiMessage } from "@/lib/posts-messages";
import { rateLimit } from "@/lib/rate-limit";
import { deleteStoredImage, saveImage } from "@/lib/storage";

function postError(request: Request, locale: Locale, message: string) {
  if (wantsJson(request)) {
    return fail(400, "BAD_REQUEST", message);
  }
  return redirectTo(
    request,
    `/${locale}/plaza/new?error=${encodeURIComponent(message)}`,
  );
}

export async function POST(request: Request) {
  const locale = await getLocale();

  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", postApiMessage(locale, "badOrigin"));
  }

  if (wantsJson(request)) {
    return fail(400, "BAD_REQUEST", postApiMessage(locale, "formOnly"));
  }

  const user = await getSessionUser();
  if (!user) {
    return redirectTo(
      request,
      `/${locale}/login?next=${encodeURIComponent(`/${locale}/plaza/new`)}`,
    );
  }

  const limited = rateLimit(`post:${user.id}`, 6, 60 * 60 * 1000);
  if (!limited.ok) {
    return postError(request, locale, postApiMessage(locale, "postRateLimited"));
  }

  const formData = await request.formData();
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const files = formData
    .getAll("images")
    .filter((value): value is File => value instanceof File && value.size > 0);

  if (title.length < 2 || title.length > 120) {
    return postError(request, locale, postApiMessage(locale, "titleLength"));
  }
  if (content.length < 1 || content.length > 5000) {
    return postError(request, locale, postApiMessage(locale, "contentLength"));
  }
  if (files.length > 9) {
    return postError(request, locale, postApiMessage(locale, "imageLimit"));
  }
  if (hasSensitiveContent(title, content)) {
    return postError(request, locale, postApiMessage(locale, "sensitiveContent"));
  }

  const now = new Date();
  const folder = `posts/${now.getFullYear()}/${String(
    now.getMonth() + 1,
  ).padStart(2, "0")}`;
  const savedKeys: string[] = [];

  try {
    for (const file of files) {
      const saved = await saveImage(file, folder);
      savedKeys.push(saved.key);
    }
  } catch (error) {
    await Promise.all(savedKeys.map((key) => deleteStoredImage(key)));
    return postError(
      request,
      locale,
      locale === "zh-cn" && error instanceof Error
        ? error.message
        : postApiMessage(locale, "imageUploadFailed"),
    );
  }

  try {
    const created = await db.transaction(async (tx) => {
      const [post] = await tx
        .insert(posts)
        .values({
          title,
          content,
          authorId: user.id,
          status: "visible",
        })
        .returning({ id: posts.id });

      if (savedKeys.length > 0) {
        await tx.insert(postImages).values(
          savedKeys.map((key, index) => ({
            postId: post.id,
            key,
            sortOrder: index,
          })),
        );
      }

      return post;
    });

    return redirectTo(request, `/${locale}/plaza/${created.id}?published=1`);
  } catch (error) {
    await Promise.all(savedKeys.map((key) => deleteStoredImage(key)));
    console.error("[api/posts] 发布失败", error);
    return postError(request, locale, postApiMessage(locale, "publishFailed"));
  }
}
