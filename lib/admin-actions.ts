"use server";

import { and, count, eq, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  comments,
  feedback,
  itemAliases,
  items,
  postComments,
  posts,
  reports,
  sessions,
  supplements,
  users,
} from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { getSessionUser } from "@/lib/auth/session";
import { isCategoryKey } from "@/lib/categories";
import { isFeedbackStatus } from "@/lib/feedback";
import {
  notifyFollowersOnItemPublished,
  notifyFollowersOnItemSupplement,
} from "@/lib/follows";
import { getLocale } from "@/lib/i18n/server";
import type { Locale } from "@/lib/i18n/config";
import { isRegionKey } from "@/lib/regions";
import { softDeleteComment, updateCommentStatus } from "@/lib/comments";
import {
  broadcastMessage,
  findMessageRecipient,
  sendMessageToUser,
} from "@/lib/messages";
import { createNotification } from "@/lib/notifications";
import { loadReportTargets, reportTargetKey } from "@/lib/reports";
import { saveImage } from "@/lib/storage";

async function notify(input: Parameters<typeof createNotification>[0]) {
  try {
    await createNotification(input);
  } catch (error) {
    console.error("[admin] 通知创建失败", error);
  }
}

async function notifyFollowedScopes(
  input: Parameters<typeof notifyFollowersOnItemPublished>[0],
) {
  try {
    await notifyFollowersOnItemPublished(input);
  } catch (error) {
    console.error("[admin] 追更通知创建失败", error);
  }
}

async function notifyFollowedSupplement(
  input: Parameters<typeof notifyFollowersOnItemSupplement>[0],
) {
  try {
    await notifyFollowersOnItemSupplement(input);
  } catch (error) {
    console.error("[admin] 追更补充通知创建失败", error);
  }
}

const COPY = {
  "zh-cn": {
    adminRequired: "需要管理员权限",
    titleLength: "标题需为 1–120 字",
    invalidCategory: "分类不合法",
    invalidRegion: "地区不合法",
    invalidYears: "年代范围不合法",
    summaryTooLong: "摘要不能超过 280 字",
    contentRequired: "主介绍不能为空",
    invalidItemStatus: "状态仅支持待审核、上架或下线",
    aliasTooLong: "单个别名不能超过 120 字",
    coverFailed: "封面更新失败",
    statusInvalid: "状态不合法",
    chooseTarget: "请选择另一个有效条目",
    itemMissing: "条目不存在",
    sourceMerged: "该条目已经合并",
    targetMerged: "目标条目已经被合并",
    targetNotPublished: "目标条目必须处于上架状态",
    mergeFailed: "合并失败",
    currentPasswordRequired: "请输入当前密码",
    newPasswordLength: "新密码需为 12–72 位",
    passwordMismatch: "两次输入的新密码不一致",
    wrongPassword: "当前密码不正确",
    userReportBanOrDismiss: "用户举报请选择封禁或驳回",
    targetHandled: "目标内容不存在或已被处理",
    targetMissing: "目标内容不存在",
    cannotBanAdmin: "不能封禁管理员账号",
    userDeletedCannotBan: "该用户已注销，无法封禁",
    reportBanReason: "举报处置：封禁用户",
    invalidMode: "发送方式不合法",
    messageTitleLength: "标题需为 1–120 字",
    messageContentLength: "正文需为 1–2000 字",
    recipientRequired: "请填写接收人用户名",
    recipientMissing: "未找到该用户，或账号已注销",
    deletedUserCannotBan: "已注销账号不能封禁或解封",
    adminBanReason: "管理员封禁",
  },
  "zh-tw": {
    adminRequired: "需要管理員權限",
    titleLength: "標題需為 1–120 字",
    invalidCategory: "分類不合法",
    invalidRegion: "地區不合法",
    invalidYears: "年代範圍不合法",
    summaryTooLong: "摘要不能超過 280 字",
    contentRequired: "主介紹不能為空",
    invalidItemStatus: "狀態僅支援待審核、上架或下線",
    aliasTooLong: "單一別名不能超過 120 字",
    coverFailed: "封面更新失敗",
    statusInvalid: "狀態不合法",
    chooseTarget: "請選擇另一個有效條目",
    itemMissing: "條目不存在",
    sourceMerged: "該條目已經合併",
    targetMerged: "目標條目已經被合併",
    targetNotPublished: "目標條目必須處於上架狀態",
    mergeFailed: "合併失敗",
    currentPasswordRequired: "請輸入目前密碼",
    newPasswordLength: "新密碼需為 12–72 位",
    passwordMismatch: "兩次輸入的新密碼不一致",
    wrongPassword: "目前密碼不正確",
    userReportBanOrDismiss: "使用者檢舉請選擇封禁或駁回",
    targetHandled: "目標內容不存在或已被處理",
    targetMissing: "目標內容不存在",
    cannotBanAdmin: "不能封禁管理員帳號",
    userDeletedCannotBan: "該使用者已註銷，無法封禁",
    reportBanReason: "檢舉處置：封禁使用者",
    invalidMode: "傳送方式不合法",
    messageTitleLength: "標題需為 1–120 字",
    messageContentLength: "正文需為 1–2000 字",
    recipientRequired: "請填寫收件人使用者名稱",
    recipientMissing: "找不到該使用者，或帳號已註銷",
    deletedUserCannotBan: "已註銷帳號不能封禁或解封",
    adminBanReason: "管理員封禁",
  },
  en: {
    adminRequired: "Admin permission required",
    titleLength: "Title must be 1–120 characters",
    invalidCategory: "Invalid category",
    invalidRegion: "Invalid region",
    invalidYears: "Invalid year range",
    summaryTooLong: "Summary cannot exceed 280 characters",
    contentRequired: "Main content is required",
    invalidItemStatus: "Status must be pending, published, or offline",
    aliasTooLong: "Each alias must be 120 characters or fewer",
    coverFailed: "Failed to update cover",
    statusInvalid: "Invalid status",
    chooseTarget: "Choose another valid entry",
    itemMissing: "Entry not found",
    sourceMerged: "This entry has already been merged",
    targetMerged: "The target entry has already been merged",
    targetNotPublished: "The target entry must be published",
    mergeFailed: "Merge failed",
    currentPasswordRequired: "Enter your current password",
    newPasswordLength: "New password must be 12–72 characters",
    passwordMismatch: "The new passwords do not match",
    wrongPassword: "Current password is incorrect",
    userReportBanOrDismiss: "For user reports, choose ban or dismiss",
    targetHandled: "The target content does not exist or has already been handled",
    targetMissing: "The target content does not exist",
    cannotBanAdmin: "Admin accounts cannot be banned",
    userDeletedCannotBan: "This user has been deleted and cannot be banned",
    reportBanReason: "Report handling: user banned",
    invalidMode: "Invalid delivery mode",
    messageTitleLength: "Title must be 1–120 characters",
    messageContentLength: "Body must be 1–2000 characters",
    recipientRequired: "Enter the recipient username",
    recipientMissing: "User not found, or the account has been deleted",
    deletedUserCannotBan: "Deleted accounts cannot be banned or unbanned",
    adminBanReason: "Banned by admin",
  },
} as const;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function requireAdmin() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user || user.role !== "admin") {
    throw new Error(COPY[locale].adminRequired);
  }
  return user;
}

function adminPath(locale: Locale, path: string) {
  return path.startsWith("/admin") ? `/${locale}${path}` : path;
}

function backWithError(
  locale: Locale,
  path: string,
  message: string,
): never {
  redirect(`${adminPath(locale, path)}?error=${encodeURIComponent(message)}`);
}

function parseAliases(value: FormDataEntryValue | null) {
  const aliases = String(value ?? "")
    .split(/[\n,，]+/)
    .map((alias) => alias.trim())
    .filter(Boolean);

  return [...new Set(aliases)].slice(0, 10);
}

export async function updateItemAction(itemId: string, formData: FormData) {
  const admin = await requireAdmin();
  const locale = await getLocale();
  const copy = COPY[locale];

  const path = `/admin/items/${itemId}`;
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const region = String(formData.get("region") ?? "mainland");
  const status = String(formData.get("status") ?? "");
  const yearStart = Number(formData.get("yearStart"));
  const yearEnd = Number(formData.get("yearEnd"));
  const summary = String(formData.get("summary") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const aliases = parseAliases(formData.get("aliases"));
  const cover = formData.get("cover");
  const coverIsAiGenerated = formData.get("coverIsAiGenerated") === "on";

  if (!title || title.length > 120) {
    backWithError(locale, path, copy.titleLength);
  }
  if (!isCategoryKey(category)) {
    backWithError(locale, path, copy.invalidCategory);
  }
  if (!isRegionKey(region)) {
    backWithError(locale, path, copy.invalidRegion);
  }
  if (
    !Number.isInteger(yearStart) ||
    !Number.isInteger(yearEnd) ||
    yearStart < 1900 ||
    yearEnd > 2100 ||
    yearStart > yearEnd
  ) {
    backWithError(locale, path, copy.invalidYears);
  }
  if (summary.length > 280) {
    backWithError(locale, path, copy.summaryTooLong);
  }
  if (!content) {
    backWithError(locale, path, copy.contentRequired);
  }
  if (
    status !== "pending" &&
    status !== "published" &&
    status !== "offline"
  ) {
    backWithError(locale, path, copy.invalidItemStatus);
  }
  if (aliases.some((alias) => alias.length > 120)) {
    backWithError(locale, path, copy.aliasTooLong);
  }

  let coverImageKey: string | undefined;
  if (cover instanceof File && cover.size > 0) {
    try {
      coverImageKey = (await saveImage(cover, "items")).key;
    } catch (error) {
      backWithError(
        locale,
        path,
        error instanceof Error ? error.message : copy.coverFailed,
      );
    }
  }

  const [previous] = await db
    .select({ status: items.status, createdBy: items.createdBy })
    .from(items)
    .where(eq(items.id, itemId))
    .limit(1);

  await db.transaction(async (tx) => {
    await tx
      .update(items)
      .set({
        title,
        category,
        region,
        status,
        yearStart,
        yearEnd,
        summary: summary || null,
        content,
        coverIsAiGenerated,
        ...(coverImageKey ? { coverImageKey } : {}),
        ...(status === "published"
          ? { approvedAt: sql`coalesce(${items.approvedAt}, now())` }
          : {}),
      })
      .where(eq(items.id, itemId));

    await tx.delete(itemAliases).where(eq(itemAliases.itemId, itemId));
    if (aliases.length > 0) {
      await tx
        .insert(itemAliases)
        .values(aliases.map((alias) => ({ itemId, alias })));
    }
  });

  if (
    previous &&
    previous.status === "pending" &&
    previous.status !== status &&
    (status === "published" || status === "offline")
  ) {
    await notify({
      userId: previous.createdBy,
      type: status === "published" ? "item_approved" : "item_rejected",
      actorId: admin.id,
      targetType: "item",
      targetId: itemId,
      params: { itemId },
    });
  }

  if (previous && previous.status !== "published" && status === "published") {
    await notifyFollowedScopes({
      itemId,
      itemCreatorId: previous.createdBy,
      category,
      yearStart,
      yearEnd,
      actorId: admin.id,
    });
  }

  revalidatePath(`/${locale}`);
  revalidatePath(`/${locale}/item/${itemId}`);
  revalidatePath(`/${locale}/admin/items`);
  revalidatePath(`/${locale}/me`);
  redirect(`/${locale}${path}?saved=1`);
}

export async function setItemStatusAction(itemId: string, formData: FormData) {
  const admin = await requireAdmin();
  const locale = await getLocale();
  const copy = COPY[locale];

  const status = String(formData.get("status") ?? "");
  if (status !== "published" && status !== "offline") {
    backWithError(locale, "/admin/items", copy.statusInvalid);
  }

  const [previous] = await db
    .select({
      status: items.status,
      createdBy: items.createdBy,
      category: items.category,
      yearStart: items.yearStart,
      yearEnd: items.yearEnd,
    })
    .from(items)
    .where(eq(items.id, itemId))
    .limit(1);

  await db
    .update(items)
    .set({
      status,
      ...(status === "published"
        ? { approvedAt: sql`coalesce(${items.approvedAt}, now())` }
        : {}),
    })
    .where(eq(items.id, itemId));

  if (previous && previous.status === "pending") {
    await notify({
      userId: previous.createdBy,
      type: status === "published" ? "item_approved" : "item_rejected",
      actorId: admin.id,
      targetType: "item",
      targetId: itemId,
      params: { itemId },
    });
  }

  if (previous && previous.status !== "published" && status === "published") {
    await notifyFollowedScopes({
      itemId,
      itemCreatorId: previous.createdBy,
      category: previous.category,
      yearStart: previous.yearStart,
      yearEnd: previous.yearEnd,
      actorId: admin.id,
    });
  }

  revalidatePath(`/${locale}`);
  revalidatePath(`/${locale}/item/${itemId}`);
  revalidatePath(`/${locale}/admin/items`);
  revalidatePath(`/${locale}/me`);
  redirect(
    `/${locale}/admin/items?updated=${
      status === "published" ? "online" : "offline"
    }`,
  );
}

export async function mergeItemAction(itemId: string, formData: FormData) {
  await requireAdmin();
  const locale = await getLocale();
  const copy = COPY[locale];

  const path = `/admin/items/${itemId}`;
  const targetId = String(formData.get("targetId") ?? "").trim();

  if (!UUID_PATTERN.test(targetId) || targetId === itemId) {
    backWithError(locale, path, copy.chooseTarget);
  }

  try {
    await db.transaction(async (tx) => {
      const [source] = await tx
        .select()
        .from(items)
        .where(eq(items.id, itemId))
        .limit(1);
      const [target] = await tx
        .select()
        .from(items)
        .where(eq(items.id, targetId))
        .limit(1);

      if (!source || !target) throw new Error(copy.itemMissing);
      if (source.mergedIntoId) throw new Error(copy.sourceMerged);
      if (target.mergedIntoId) throw new Error(copy.targetMerged);
      if (target.status !== "published") {
        throw new Error(copy.targetNotPublished);
      }

      const sourceAliases = await tx
        .select({ alias: itemAliases.alias })
        .from(itemAliases)
        .where(eq(itemAliases.itemId, itemId));

      const aliasSet = new Set(
        [source.title, ...sourceAliases.map((row) => row.alias)]
          .map((alias) => alias.trim())
          .filter(Boolean),
      );

      if (aliasSet.size > 0) {
        await tx
          .insert(itemAliases)
          .values(
            [...aliasSet].map((alias) => ({ itemId: targetId, alias })),
          )
          .onConflictDoNothing();
      }

      await tx
        .update(comments)
        .set({ itemId: targetId })
        .where(eq(comments.itemId, itemId));
      await tx
        .update(supplements)
        .set({ itemId: targetId })
        .where(eq(supplements.itemId, itemId));

      const [visible] = await tx
        .select({ total: count() })
        .from(comments)
        .where(
          and(eq(comments.itemId, targetId), eq(comments.status, "visible")),
        );

      await tx
        .update(items)
        .set({
          commentCount: Number(visible?.total ?? 0),
          ...(target.coverImageKey
            ? {}
            : { coverImageKey: source.coverImageKey }),
        })
        .where(eq(items.id, targetId));

      await tx
        .update(items)
        .set({ mergedIntoId: targetId, status: "offline", commentCount: 0 })
        .where(eq(items.id, itemId));
    });
  } catch (error) {
    backWithError(
      locale,
      path,
      error instanceof Error ? error.message : copy.mergeFailed,
    );
  }

  revalidatePath(`/${locale}`);
  revalidatePath(`/${locale}/item/${itemId}`);
  revalidatePath(`/${locale}/item/${targetId}`);
  revalidatePath(`/${locale}/admin/items`);
  redirect(`/${locale}/admin/items/${targetId}?merged=1`);
}

export async function commentAction(commentId: string, formData: FormData) {
  await requireAdmin();
  const locale = await getLocale();

  const action = String(formData.get("action") ?? "");

  if (action === "delete") {
    await softDeleteComment(commentId);
  } else if (action === "hidden" || action === "visible") {
    await updateCommentStatus(commentId, action);
  } else {
    redirect(`/${locale}/admin/comments?error=action`);
  }

  revalidatePath(`/${locale}`);
  revalidatePath(`/${locale}/admin/comments`);
  redirect(`/${locale}/admin/comments?updated=1`);
}

export async function reviewSupplementAction(
  supplementId: string,
  formData: FormData,
) {
  const admin = await requireAdmin();
  const locale = await getLocale();

  if (!UUID_PATTERN.test(supplementId)) {
    redirect(`/${locale}/admin/supplements?error=id`);
  }

  const decision = String(formData.get("decision") ?? "");
  if (decision !== "approve" && decision !== "reject") {
    redirect(`/${locale}/admin/supplements?error=action`);
  }

  const [updated] = await db
    .update(supplements)
    .set({
      status: decision === "approve" ? "visible" : "hidden",
      reviewedAt: new Date(),
    })
    .where(
      and(eq(supplements.id, supplementId), isNull(supplements.reviewedAt)),
    )
    .returning({
      itemId: supplements.itemId,
      userId: supplements.userId,
      createdAt: supplements.createdAt,
    });

  if (!updated) {
    redirect(`/${locale}/admin/supplements?error=reviewed`);
  }

  await notify({
    userId: updated.userId,
    type:
      decision === "approve"
        ? "supplement_approved"
        : "supplement_rejected",
    actorId: admin.id,
    targetType: "item",
    targetId: updated.itemId,
    params: { itemId: updated.itemId, supplementId },
  });

  if (decision === "approve") {
    const [item] = await db
      .select({
        createdBy: items.createdBy,
        status: items.status,
        mergedIntoId: items.mergedIntoId,
      })
      .from(items)
      .where(eq(items.id, updated.itemId))
      .limit(1);

    if (item?.status === "published" && !item.mergedIntoId) {
      await notifyFollowedSupplement({
        itemId: updated.itemId,
        itemCreatorId: item.createdBy,
        supplementId,
        supplementAuthorId: updated.userId,
        supplementCreatedAt: updated.createdAt,
        actorId: admin.id,
      });
    }
  }

  revalidatePath(`/${locale}`);
  revalidatePath(`/${locale}/item/${updated.itemId}`);
  revalidatePath(`/${locale}/admin/supplements`);
  revalidatePath(`/${locale}/me`);
  redirect(`/${locale}/admin/supplements?updated=1`);
}

export async function changePasswordAction(formData: FormData) {
  const user = await requireAdmin();
  const locale = await getLocale();
  const copy = COPY[locale];

  const path = "/admin/settings";
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!currentPassword) {
    backWithError(locale, path, copy.currentPasswordRequired);
  }
  if (newPassword.length < 12 || newPassword.length > 72) {
    backWithError(locale, path, copy.newPasswordLength);
  }
  if (newPassword !== confirmPassword) {
    backWithError(locale, path, copy.passwordMismatch);
  }

  const [row] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);

  if (!row || !(await verifyPassword(currentPassword, row.passwordHash))) {
    backWithError(locale, path, copy.wrongPassword);
  }

  await db
    .update(users)
    .set({ passwordHash: await hashPassword(newPassword), updatedAt: new Date() })
    .where(eq(users.id, user.id));

  redirect(`/${locale}${path}?ok=1`);
}

export async function postStatusAction(postId: string, formData: FormData) {
  await requireAdmin();
  const locale = await getLocale();

  if (!UUID_PATTERN.test(postId)) {
    redirect(`/${locale}/admin/posts?error=id`);
  }

  const status = String(formData.get("status") ?? "");
  if (status !== "visible" && status !== "hidden" && status !== "deleted") {
    redirect(`/${locale}/admin/posts?error=status`);
  }

  await db
    .update(posts)
    .set({ status, updatedAt: new Date() })
    .where(eq(posts.id, postId));

  revalidatePath(`/${locale}/plaza`);
  revalidatePath(`/${locale}/plaza/${postId}`);
  revalidatePath(`/${locale}/admin/posts`);
  revalidatePath(`/${locale}/me`);
  redirect(`/${locale}/admin/posts?updated=${status}`);
}

type ReportTargetTypeValue =
  | "post"
  | "item"
  | "item_comment"
  | "post_comment"
  | "supplement"
  | "user";

async function setPostCommentStatus(
  commentId: string,
  status: "hidden" | "deleted",
) {
  return db.transaction(async (tx) => {
    const [comment] = await tx
      .select({
        id: postComments.id,
        postId: postComments.postId,
        status: postComments.status,
      })
      .from(postComments)
      .where(eq(postComments.id, commentId))
      .limit(1);

    if (!comment || comment.status === "deleted") return false;
    if (comment.status === status) return true;

    await tx
      .update(postComments)
      .set({ status })
      .where(eq(postComments.id, commentId));

    if (comment.status === "visible") {
      await tx
        .update(posts)
        .set({ commentCount: sql`greatest(${posts.commentCount} - 1, 0)` })
        .where(eq(posts.id, comment.postId));
    }

    return true;
  });
}

async function hideOrDeleteTarget(
  targetType: ReportTargetTypeValue,
  targetId: string,
  action: "hide" | "delete",
) {
  if (targetType === "post") {
    const [row] = await db
      .update(posts)
      .set({
        status: action === "hide" ? "hidden" : "deleted",
        updatedAt: new Date(),
      })
      .where(eq(posts.id, targetId))
      .returning({ id: posts.id });
    return Boolean(row);
  }

  if (targetType === "item") {
    const [row] = await db
      .update(items)
      .set({ status: "offline", updatedAt: new Date() })
      .where(eq(items.id, targetId))
      .returning({ id: items.id });
    return Boolean(row);
  }

  if (targetType === "item_comment") {
    if (action === "hide") {
      return (await updateCommentStatus(targetId, "hidden")) === "ok";
    }
    return (await softDeleteComment(targetId)) === "ok";
  }

  if (targetType === "post_comment") {
    return setPostCommentStatus(
      targetId,
      action === "hide" ? "hidden" : "deleted",
    );
  }

  if (targetType === "supplement") {
    const [row] = await db
      .update(supplements)
      .set({
        status: action === "hide" ? "hidden" : "deleted",
        reviewedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(supplements.id, targetId))
      .returning({ id: supplements.id });
    return Boolean(row);
  }

  return false;
}

async function banUserById(userId: string, reason: string | null) {
  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({
        bannedAt: new Date(),
        bannedReason: reason,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    // 封禁后立即失效所有登录会话
    await tx.delete(sessions).where(eq(sessions.userId, userId));
  });
}

async function reportTargetPath(
  targetType: ReportTargetTypeValue,
  targetId: string,
) {
  if (targetType === "post") return `/plaza/${targetId}`;
  if (targetType === "item") return `/item/${targetId}`;

  if (targetType === "item_comment") {
    const [row] = await db
      .select({ itemId: comments.itemId })
      .from(comments)
      .where(eq(comments.id, targetId))
      .limit(1);
    return row ? `/item/${row.itemId}#comments` : null;
  }

  if (targetType === "post_comment") {
    const [row] = await db
      .select({ postId: postComments.postId })
      .from(postComments)
      .where(eq(postComments.id, targetId))
      .limit(1);
    return row ? `/plaza/${row.postId}#comments` : null;
  }

  if (targetType === "supplement") {
    const [row] = await db
      .select({ itemId: supplements.itemId })
      .from(supplements)
      .where(eq(supplements.id, targetId))
      .limit(1);
    return row ? `/item/${row.itemId}#supplements` : null;
  }

  const [row] = await db
    .select({ username: users.username, deletedAt: users.deletedAt })
    .from(users)
    .where(eq(users.id, targetId))
    .limit(1);
  return row && !row.deletedAt
    ? `/u/${encodeURIComponent(row.username)}`
    : null;
}

export async function resolveReportAction(
  reportId: string,
  formData: FormData,
) {
  const admin = await requireAdmin();
  const locale = await getLocale();
  const copy = COPY[locale];

  if (!UUID_PATTERN.test(reportId)) {
    redirect(`/${locale}/admin/reports?error=id`);
  }

  const action = String(formData.get("action") ?? "");
  if (
    action !== "hide" &&
    action !== "delete" &&
    action !== "ban" &&
    action !== "dismiss"
  ) {
    redirect(`/${locale}/admin/reports?error=action`);
  }

  const [report] = await db
    .select()
    .from(reports)
    .where(eq(reports.id, reportId))
    .limit(1);

  if (!report) {
    redirect(`/${locale}/admin/reports?error=notfound`);
  }
  if (report.status !== "pending") {
    redirect(`/${locale}/admin/reports?error=handled`);
  }

  const now = new Date();

  if (action === "dismiss") {
    await db
      .update(reports)
      .set({
        status: "dismissed",
        resolvedAt: now,
        resolvedBy: admin.id,
        updatedAt: now,
      })
      .where(eq(reports.id, reportId));

    const path = await reportTargetPath(report.targetType, report.targetId);
    await notify({
      userId: report.reporterId,
      type: "report_dismissed",
      actorId: admin.id,
      targetType: "report",
      targetId: reportId,
      params: { action, path: path ?? undefined },
    });

    revalidatePath(`/${locale}/admin/reports`);
    redirect(`/${locale}/admin/reports?updated=dismissed`);
  }

  if (action === "hide" || action === "delete") {
    if (report.targetType === "user") {
      backWithError(locale, "/admin/reports", copy.userReportBanOrDismiss);
    }

    const changed = await hideOrDeleteTarget(
      report.targetType,
      report.targetId,
      action,
    );
    if (!changed) {
      backWithError(locale, "/admin/reports", copy.targetHandled);
    }
  } else if (action === "ban") {
    const targets = await loadReportTargets([report], locale);
    const target = targets.get(
      reportTargetKey(report.targetType, report.targetId),
    );

    if (!target) {
      backWithError(locale, "/admin/reports", copy.targetMissing);
    }
    if (target.authorRole === "admin") {
      backWithError(locale, "/admin/reports", copy.cannotBanAdmin);
    }
    if (target.authorDeletedAt) {
      backWithError(locale, "/admin/reports", copy.userDeletedCannotBan);
    }
    if (!target.authorBannedAt) {
      await banUserById(target.authorId, copy.reportBanReason);
      await notify({
        userId: target.authorId,
        type: "account_banned",
        actorId: admin.id,
        targetType: "account",
        targetId: target.authorId,
        params: {},
      });
    }
  }

  await db
    .update(reports)
    .set({
      status: "resolved",
      resolvedAt: now,
      resolvedBy: admin.id,
      updatedAt: now,
    })
    .where(
      and(
        eq(reports.targetType, report.targetType),
        eq(reports.targetId, report.targetId),
        eq(reports.status, "pending"),
      ),
    );

  const resolvedPath = await reportTargetPath(
    report.targetType,
    report.targetId,
  );
  await notify({
    userId: report.reporterId,
    type: "report_resolved",
    actorId: admin.id,
    targetType: "report",
    targetId: reportId,
    params: { action, path: resolvedPath ?? undefined },
  });

  revalidatePath(`/${locale}`);
  revalidatePath(`/${locale}/plaza`);
  revalidatePath(`/${locale}/admin/reports`);
  revalidatePath(`/${locale}/admin/posts`);
  revalidatePath(`/${locale}/admin/comments`);
  revalidatePath(`/${locale}/admin/supplements`);
  revalidatePath(`/${locale}/admin/users`);
  revalidatePath(`/${locale}/me`);
  redirect(`/${locale}/admin/reports?updated=${action}`);
}

export async function updateFeedbackStatusAction(
  feedbackId: string,
  formData: FormData,
) {
  const admin = await requireAdmin();
  const locale = await getLocale();

  if (!UUID_PATTERN.test(feedbackId)) {
    redirect(`/${locale}/admin/feedback?error=id`);
  }

  const status = String(formData.get("status") ?? "");
  if (!isFeedbackStatus(status)) {
    redirect(`/${locale}/admin/feedback?error=status`);
  }

  const [row] = await db
    .update(feedback)
    .set({
      status,
      handledAt: status === "resolved" ? new Date() : null,
      handledBy: status === "resolved" ? admin.id : null,
      updatedAt: new Date(),
    })
    .where(eq(feedback.id, feedbackId))
    .returning({ id: feedback.id });

  if (!row) {
    redirect(`/${locale}/admin/feedback?error=notfound`);
  }

  revalidatePath(`/${locale}/admin/feedback`);
  redirect(`/${locale}/admin/feedback?updated=${status}`);
}

export async function sendMessageAction(formData: FormData) {
  const admin = await requireAdmin();
  const locale = await getLocale();
  const copy = COPY[locale];

  const path = "/admin/messages";
  const mode = String(formData.get("mode") ?? "single");
  const username = String(formData.get("username") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();

  if (mode !== "single" && mode !== "broadcast") {
    backWithError(locale, path, copy.invalidMode);
  }
  if (title.length < 1 || title.length > 120) {
    backWithError(locale, path, copy.messageTitleLength);
  }
  if (content.length < 1 || content.length > 2000) {
    backWithError(locale, path, copy.messageContentLength);
  }

  if (mode === "broadcast") {
    const sent = await broadcastMessage({
      senderId: admin.id,
      title,
      content,
    });
    revalidatePath(`/${locale}/admin/messages`);
    revalidatePath(`/${locale}/me`);
    redirect(`/${locale}/admin/messages?sent=broadcast&count=${sent}`);
  }

  if (!username) {
    backWithError(locale, path, copy.recipientRequired);
  }

  const recipient = await findMessageRecipient(username);
  if (!recipient) {
    backWithError(locale, path, copy.recipientMissing);
  }

  await sendMessageToUser({
    userId: recipient.id,
    senderId: admin.id,
    title,
    content,
  });

  revalidatePath(`/${locale}/admin/messages`);
  revalidatePath(`/${locale}/me`);
  redirect(
    `/${locale}/admin/messages?sent=single&to=${encodeURIComponent(
      recipient.username,
    )}`,
  );
}

export async function banUserAction(userId: string, formData: FormData) {
  const admin = await requireAdmin();
  const locale = await getLocale();
  const copy = COPY[locale];

  if (!UUID_PATTERN.test(userId)) {
    redirect(`/${locale}/admin/users?error=id`);
  }

  const action = String(formData.get("action") ?? "");
  if (action !== "ban" && action !== "unban") {
    redirect(`/${locale}/admin/users?error=action`);
  }

  const [user] = await db
    .select({
      id: users.id,
      role: users.role,
      bannedAt: users.bannedAt,
      deletedAt: users.deletedAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) {
    redirect(`/${locale}/admin/users?error=notfound`);
  }
  if (user.role === "admin") {
    backWithError(locale, "/admin/users", copy.cannotBanAdmin);
  }
  if (user.deletedAt) {
    backWithError(locale, "/admin/users", copy.deletedUserCannotBan);
  }

  if (action === "ban") {
    const reason = String(formData.get("reason") ?? "").trim().slice(0, 200);
    await banUserById(userId, reason || copy.adminBanReason);

    if (!user.bannedAt) {
      await notify({
        userId,
        type: "account_banned",
        actorId: admin.id,
        targetType: "account",
        targetId: userId,
        params: {},
      });
    }

    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/plaza`);
  } else {
    await db
      .update(users)
      .set({ bannedAt: null, bannedReason: null, updatedAt: new Date() })
      .where(eq(users.id, userId));

    if (user.bannedAt) {
      await notify({
        userId,
        type: "account_unbanned",
        actorId: admin.id,
        targetType: "account",
        targetId: userId,
        params: {},
      });
    }

    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/plaza`);
  }

  revalidatePath(`/${locale}/admin/users`);
  revalidatePath(`/${locale}/admin/reports`);
  redirect(`/${locale}/admin/users?updated=${action}`);
}
