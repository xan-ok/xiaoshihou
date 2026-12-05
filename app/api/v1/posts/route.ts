import { db } from "@/db";
import { postImages, posts } from "@/db/schema";
import { fail } from "@/lib/api/response";
import {
  isSameOrigin,
  redirectTo,
  wantsJson,
} from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import {
  hasSensitiveContent,
  SENSITIVE_CONTENT_MESSAGE,
} from "@/lib/content-filter";
import { rateLimit } from "@/lib/rate-limit";
import { deleteStoredImage, saveImage } from "@/lib/storage";

function postError(request: Request, message: string) {
  if (wantsJson(request)) {
    return fail(400, "BAD_REQUEST", message);
  }
  return redirectTo(
    request,
    `/plaza/new?error=${encodeURIComponent(message)}`,
  );
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  if (wantsJson(request)) {
    return fail(400, "BAD_REQUEST", "发帖暂仅支持表单提交");
  }

  const user = await getSessionUser();
  if (!user) return redirectTo(request, "/login?next=/plaza/new");

  const limited = rateLimit(`post:${user.id}`, 6, 60 * 60 * 1000);
  if (!limited.ok) {
    return postError(request, "发帖过于频繁，请稍后再试");
  }

  const formData = await request.formData();
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const files = formData
    .getAll("images")
    .filter((value): value is File => value instanceof File && value.size > 0);

  if (title.length < 2 || title.length > 120) {
    return postError(request, "标题长度需为 2–120 字");
  }
  if (content.length < 1 || content.length > 5000) {
    return postError(request, "正文长度需为 1–5000 字");
  }
  if (files.length > 9) {
    return postError(request, "图片最多 9 张");
  }
  if (hasSensitiveContent(title, content)) {
    return postError(request, SENSITIVE_CONTENT_MESSAGE);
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
      error instanceof Error ? error.message : "图片上传失败",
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

    return redirectTo(request, `/plaza/${created.id}?published=1`);
  } catch (error) {
    await Promise.all(savedKeys.map((key) => deleteStoredImage(key)));
    console.error("[api/posts] 发布失败", error);
    return postError(request, "发布失败，请稍后重试");
  }
}
