"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import { deleteStoredImage, saveImage } from "@/lib/storage";

function backWithError(message: string): never {
  redirect(`/me?error=${encodeURIComponent(message)}`);
}

export async function updateProfileAction(formData: FormData) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/me");
  }

  const bio = String(formData.get("bio") ?? "").trim();
  if (bio.length > 500) {
    backWithError("个人介绍不能超过 500 字");
  }

  const avatar = formData.get("avatar");
  let avatarKey = user.avatarKey;

  if (avatar instanceof File && avatar.size > 0) {
    try {
      const saved = await saveImage(avatar, "avatars");
      avatarKey = saved.key;
    } catch (error) {
      backWithError(
        error instanceof Error ? error.message : "头像上传失败",
      );
    }
  }

  await db
    .update(users)
    .set({ bio: bio || null, avatarKey, updatedAt: new Date() })
    .where(eq(users.id, user.id));

  if (avatarKey !== user.avatarKey && user.avatarKey) {
    await deleteStoredImage(user.avatarKey);
  }

  revalidatePath("/me");
  revalidatePath("/");
  redirect("/me?ok=1");
}
