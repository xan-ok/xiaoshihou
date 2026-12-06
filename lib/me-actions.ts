"use server";

import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { deferAnalyticsEvent } from "@/lib/analytics/server";
import { hashPassword } from "@/lib/auth/password";
import { destroySession, getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import type { Locale } from "@/lib/i18n/config";
import {
  markAllMessagesRead,
  markMessageRead,
} from "@/lib/messages";
import {
  findNotification,
  markAllNotificationsRead,
  markNotificationRead,
  notificationHref,
} from "@/lib/notifications";
import { deleteStoredImage } from "@/lib/storage";

const CONFIRM_PHRASES: Record<Locale, string> = {
  "zh-cn": "注销账号",
  "zh-tw": "註銷帳號",
  en: "delete account",
};

const COPY = {
  "zh-cn": {
    adminBlocked: "管理员账号不可自助注销",
    phraseMismatch: "请输入「注销账号」并勾选确认",
    failed: "注销失败，请稍后再试",
  },
  "zh-tw": {
    adminBlocked: "管理員帳號不可自助註銷",
    phraseMismatch: "請輸入「註銷帳號」並勾選確認",
    failed: "註銷失敗，請稍後再試",
  },
  en: {
    adminBlocked: "Admin accounts cannot delete themselves",
    phraseMismatch: "Type “delete account” and tick the confirmation box",
    failed: "Deletion failed. Please try again later.",
  },
} as const;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function markMessageReadAction(messageId: string) {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) {
    redirect(`/${locale}/login?next=/${locale}/me/inbox`);
  }

  if (UUID_PATTERN.test(messageId)) {
    await markMessageRead(user.id, messageId);
  }

  revalidatePath(`/${locale}/me/inbox`);
  redirect(`/${locale}/me/inbox?tab=system&inbox=read#inbox`);
}

export async function markAllMessagesReadAction() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) {
    redirect(`/${locale}/login?next=/${locale}/me/inbox`);
  }

  await markAllMessagesRead(user.id);
  revalidatePath(`/${locale}/me/inbox`);
  redirect(`/${locale}/me/inbox?tab=system&inbox=allread#inbox`);
}

export async function markNotificationReadAction(notificationId: string) {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) {
    redirect(`/${locale}/login?next=/${locale}/me/inbox`);
  }

  if (UUID_PATTERN.test(notificationId)) {
    await markNotificationRead(user.id, notificationId);
  }

  revalidatePath(`/${locale}/me/inbox`);
  redirect(`/${locale}/me/inbox?tab=notifications#inbox`);
}

export async function markAllNotificationsReadAction() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) {
    redirect(`/${locale}/login?next=/${locale}/me/inbox`);
  }

  await markAllNotificationsRead(user.id);
  revalidatePath(`/${locale}/me/inbox`);
  redirect(`/${locale}/me/inbox?tab=notifications&inbox=allread#inbox`);
}

/** 点击通知：先标记已读，再跳到通知对应的内容页。 */
export async function openNotificationAction(notificationId: string) {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) {
    redirect(`/${locale}/login?next=/${locale}/me/inbox`);
  }

  if (!UUID_PATTERN.test(notificationId)) {
    redirect(`/${locale}/me/inbox`);
  }

  const notification = await findNotification(user.id, notificationId);
  if (!notification) {
    redirect(`/${locale}/me/inbox`);
  }

  await markNotificationRead(user.id, notificationId);
  await deferAnalyticsEvent({
    name: "notification_click",
    path: "/me/inbox",
    user,
    metadata: {
      notificationType: notification.type,
      targetType: notification.targetType,
    },
  });
  revalidatePath(`/${locale}/me/inbox`);
  redirect(`/${locale}${notificationHref(notification)}`);
}

export async function deleteAccountAction(formData: FormData) {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  const copy = COPY[locale];

  if (!user) {
    redirect(`/${locale}/login?next=/${locale}/me`);
  }

  if (user.role === "admin") {
    redirect(
      `/${locale}/me?deleteError=${encodeURIComponent(copy.adminBlocked)}`,
    );
  }

  const confirmed = formData.get("confirmCheck") === "yes";
  const phrase = String(formData.get("confirmPhrase") ?? "").trim();

  if (
    !confirmed ||
    !Object.values(CONFIRM_PHRASES).includes(phrase)
  ) {
    redirect(
      `/${locale}/me?deleteError=${encodeURIComponent(copy.phraseMismatch)}`,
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
    redirect(`/${locale}/me?deleteError=${encodeURIComponent(copy.failed)}`);
  }

  if (user.avatarKey) {
    try {
      await deleteStoredImage(user.avatarKey);
    } catch (error) {
      console.error("[me/delete] 头像文件清理失败", error);
    }
  }

  await destroySession();
  redirect(`/${locale}/login?deleted=1`);
}
