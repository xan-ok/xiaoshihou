import { eq } from "drizzle-orm";
import { db } from "@/db";
import { items, supplementImages, supplements } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import {
  formError,
  formRateLimited,
  isSameOrigin,
  readPayload,
  redirectTo,
  wantsJson,
} from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { notifyFollowersOnItemSupplement } from "@/lib/follows";
import { createNotification } from "@/lib/notifications";
import { rateLimit } from "@/lib/rate-limit";
import {
  hasSensitiveContent,
  SENSITIVE_CONTENT_MESSAGE,
} from "@/lib/content-filter";
import { deleteStoredImage, saveImage } from "@/lib/storage";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
    return redirectTo(request, `/login?next=/item/${id}`);
  }

  const limited = rateLimit(`supplement:${user.id}`, 20, 60 * 60 * 1000);
  if (!limited.ok) {
    return formRateLimited(request, `/item/${id}`, limited.retryAfterSeconds);
  }

  const contentType = request.headers.get("content-type") ?? "";
  let content = "";
  let imageFiles: File[] = [];

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    content = String(formData.get("content") ?? "").trim();
    imageFiles = formData
      .getAll("images")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);
  } else {
    const payload = await readPayload(request);
    content = (payload.content ?? "").trim();
  }

  if (content.length < 1 || content.length > 1000) {
    return formError(request, `/item/${id}`, "补充内容需为 1–1000 字");
  }

  if (hasSensitiveContent(content)) {
    return formError(request, `/item/${id}`, SENSITIVE_CONTENT_MESSAGE);
  }

  if (imageFiles.length > 6) {
    return formError(request, `/item/${id}`, "补充图片最多 6 张");
  }

  const [item] = await db
    .select({
      id: items.id,
      mergedIntoId: items.mergedIntoId,
      createdBy: items.createdBy,
      status: items.status,
    })
    .from(items)
    .where(eq(items.id, id))
    .limit(1);

  if (!item || item.mergedIntoId) {
    return fail(404, "NOT_FOUND", "条目不存在");
  }

  const now = new Date();
  const folder = `supplements/${now.getFullYear()}/${String(
    now.getMonth() + 1,
  ).padStart(2, "0")}`;
  const savedKeys: string[] = [];

  for (const file of imageFiles) {
    try {
      const saved = await saveImage(file, folder);
      savedKeys.push(saved.key);
    } catch (error) {
      await Promise.all(savedKeys.map((key) => deleteStoredImage(key)));
      return formError(
        request,
        `/item/${id}`,
        error instanceof Error ? error.message : "补充图片上传失败",
      );
    }
  }

  try {
    const [created] = await db
      .insert(supplements)
      .values({
        itemId: id,
        userId: user.id,
        content,
        status: "hidden",
        reviewedAt: null,
      })
      .returning({ id: supplements.id });

    if (savedKeys.length > 0) {
      await db.insert(supplementImages).values(
        savedKeys.map((key, index) => ({
          supplementId: created.id,
          key,
          sortOrder: index,
        })),
      );
    }

    try {
      await createNotification({
        userId: item.createdBy,
        type: "item_supplement",
        actorId: user.id,
        targetType: "item",
        targetId: id,
        params: { itemId: id, supplementId: created.id },
      });
    } catch (error) {
      // 通知失败不应回滚已提交的补充，也不应清理已上传图片。
      console.error("[api/supplements] 通知创建失败", error);
    }

    if (item.status === "published") {
      try {
        await notifyFollowersOnItemSupplement({
          itemId: id,
          itemCreatorId: item.createdBy,
          actorId: user.id,
        });
      } catch (error) {
        console.error("[api/supplements] 追更通知创建失败", error);
      }
    }

    if (wantsJson(request)) {
      return ok({ id: created.id, status: "pending" });
    }

    return redirectTo(
      request,
      `/item/${id}?supplementNotice=pending#supplements`,
    );
  } catch (error) {
    console.error("[api/supplements] 提交失败", error);
    await Promise.all(savedKeys.map((key) => deleteStoredImage(key)));
    return formError(request, `/item/${id}`, "补充提交失败，请稍后再试");
  }
}
