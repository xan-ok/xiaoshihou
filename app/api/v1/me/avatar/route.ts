import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { users } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import { isSameOrigin } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { deleteStoredImage, publicImageUrl, saveImage } from "@/lib/storage";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  const user = await getSessionUser();
  if (!user) return fail(401, "UNAUTHORIZED", "请先登录");

  const formData = await request.formData();
  const avatar = formData.get("avatar");

  if (!(avatar instanceof File) || avatar.size === 0) {
    return fail(400, "BAD_REQUEST", "请选择头像图片");
  }

  let saved;
  try {
    saved = await saveImage(avatar, "avatars");
  } catch (error) {
    return fail(
      400,
      "BAD_REQUEST",
      error instanceof Error ? error.message : "头像上传失败",
    );
  }

  try {
    await db
      .update(users)
      .set({ avatarKey: saved.key, updatedAt: new Date() })
      .where(eq(users.id, user.id));
  } catch {
    await deleteStoredImage(saved.key);
    return fail(500, "INTERNAL_ERROR", "头像保存失败，请稍后重试");
  }

  if (user.avatarKey) {
    await deleteStoredImage(user.avatarKey);
  }

  revalidatePath("/me");

  return ok({
    avatarKey: saved.key,
    avatarUrl: publicImageUrl(saved.key),
  });
}
