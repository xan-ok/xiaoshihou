"use server";

import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { destroySession, getSessionUser } from "@/lib/auth/session";
import {
  markAllMessagesRead,
  markMessageRead,
} from "@/lib/messages";
import { deleteStoredImage } from "@/lib/storage";

const CONFIRM_PHRASE = "注销账号";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function markMessageReadAction(messageId: string) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/me");
  }

  if (UUID_PATTERN.test(messageId)) {
    await markMessageRead(user.id, messageId);
  }

  revalidatePath("/me");
  redirect("/me?inbox=read#inbox");
}

export async function markAllMessagesReadAction() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/me");
  }

  await markAllMessagesRead(user.id);
  revalidatePath("/me");
  redirect("/me?inbox=allread#inbox");
}

export async function deleteAccountAction(formData: FormData) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login?next=/me");
  }

  if (user.role === "admin") {
    redirect("/me?deleteError=管理员账号不可自助注销");
  }

  const confirmed = formData.get("confirmCheck") === "yes";
  const phrase = String(formData.get("confirmPhrase") ?? "").trim();

  if (!confirmed || phrase !== CONFIRM_PHRASE) {
    redirect(
      `/me?deleteError=${encodeURIComponent(
        `请输入「${CONFIRM_PHRASE}」并勾选确认`,
      )}`,
    );
  }

  const tombstone = `已注销用户_${randomBytes(3).toString("hex")}`;
  const passwordHash = await hashPassword(
    randomBytes(24).toString("base64url"),
  );

  try {
    await db.transaction(async (tx) => {
      await tx
        .update(users)
        .set({
          username: tombstone,
          passwordHash,
          bio: null,
          avatarKey: null,
          birthday: null,
          email: null,
          deletedAt: new Date(),
          bannedAt: null,
          bannedReason: null,
          updatedAt: new Date(),
        })
        .where(eq(users.id, user.id));

      await tx.delete(sessions).where(eq(sessions.userId, user.id));
    });
  } catch (error) {
    console.error("[me/delete] 注销失败", error);
    redirect("/me?deleteError=注销失败，请稍后再试");
  }

  if (user.avatarKey) {
    try {
      await deleteStoredImage(user.avatarKey);
    } catch (error) {
      console.error("[me/delete] 头像文件清理失败", error);
    }
  }

  await destroySession();
  redirect("/login?deleted=1");
}
