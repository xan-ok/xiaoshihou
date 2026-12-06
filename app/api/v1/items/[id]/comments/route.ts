import { eq } from "drizzle-orm";
import { db } from "@/db";
import { commentImages, comments, items } from "@/db/schema";
import { fail } from "@/lib/api/response";
import {
  isSameOrigin,
  redirectTo,
  wantsJson,
} from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { adjustCommentCount } from "@/lib/comments";
import { createNotification } from "@/lib/notifications";
import {
  hasSensitiveContent,
  SENSITIVE_CONTENT_MESSAGE,
} from "@/lib/content-filter";
import { rateLimit } from "@/lib/rate-limit";
import { deleteStoredImage, saveImage } from "@/lib/storage";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function commentError(request: Request, itemId: string, message: string) {
  if (wantsJson(request)) {
    return fail(400, "BAD_REQUEST", message);
  }
  return redirectTo(
    request,
    `/item/${itemId}?commentError=${encodeURIComponent(message)}#comments`,
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!UUID_PATTERN.test(id)) {
    return fail(400, "BAD_REQUEST", "条目 ID 格式不合法");
  }

  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  const user = await getSessionUser();
  if (!user) {
    if (wantsJson(request)) {
      return fail(401, "UNAUTHORIZED", "请先登录");
    }
    return redirectTo(request, `/login?next=/item/${id}`);
  }

  const limited = rateLimit(`comment:${user.id}`, 10, 10 * 60 * 1000);
  if (!limited.ok) {
    return commentError(request, id, "操作过于频繁，请稍后再试");
  }

  if (wantsJson(request)) {
    return fail(400, "BAD_REQUEST", "评论暂仅支持表单提交");
  }

  const [item] = await db
    .select({
      id: items.id,
      mergedIntoId: items.mergedIntoId,
      createdBy: items.createdBy,
    })
    .from(items)
    .where(eq(items.id, id))
    .limit(1);

  if (!item || item.mergedIntoId) {
    return fail(404, "NOT_FOUND", "条目不存在");
  }

  const formData = await request.formData();
  const content = String(formData.get("content") ?? "").trim();
  const files = formData
    .getAll("images")
    .filter((value): value is File => value instanceof File && value.size > 0);

  if (content.length > 2000) {
    return commentError(request, id, "评论不能超过 2000 字");
  }

  if (hasSensitiveContent(content)) {
    return commentError(request, id, SENSITIVE_CONTENT_MESSAGE);
  }

  if (files.length > 9) {
    return commentError(request, id, "单条评论最多 9 张图片");
  }

  if (!content && files.length === 0) {
    return commentError(request, id, "请填写评论或上传图片");
  }

  const now = new Date();
  const folder = `comments/${now.getFullYear()}/${String(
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
    return commentError(
      request,
      id,
      error instanceof Error ? error.message : "图片上传失败",
    );
  }

  const [created] = await db
    .insert(comments)
    .values({ itemId: id, userId: user.id, content })
    .returning({ id: comments.id });

  if (savedKeys.length > 0) {
    await db.insert(commentImages).values(
      savedKeys.map((key, index) => ({
        commentId: created.id,
        key,
        sortOrder: index,
      })),
    );
  }

  await adjustCommentCount(id, 1);

  try {
    await createNotification({
      userId: item.createdBy,
      type: "item_comment",
      actorId: user.id,
      targetType: "item",
      targetId: id,
      params: { itemId: id, commentId: created.id },
    });
  } catch (error) {
    console.error("[api/item-comments] 通知创建失败", error);
  }

  return redirectTo(request, `/item/${id}#comments`);
}
