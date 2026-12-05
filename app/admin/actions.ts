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
import { isRegionKey } from "@/lib/regions";
import { softDeleteComment, updateCommentStatus } from "@/lib/comments";
import {
  broadcastMessage,
  findMessageRecipient,
  sendMessageToUser,
} from "@/lib/messages";
import { loadReportTargets, reportTargetKey } from "@/lib/reports";
import { saveImage } from "@/lib/storage";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    throw new Error("需要管理员权限");
  }
  return user;
}

function backWithError(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function parseAliases(value: FormDataEntryValue | null) {
  const aliases = String(value ?? "")
    .split(/[\n,，]+/)
    .map((alias) => alias.trim())
    .filter(Boolean);

  return [...new Set(aliases)].slice(0, 10);
}

export async function updateItemAction(itemId: string, formData: FormData) {
  await requireAdmin();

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
    backWithError(path, "标题需为 1–120 字");
  }
  if (!isCategoryKey(category)) {
    backWithError(path, "分类不合法");
  }
  if (!isRegionKey(region)) {
    backWithError(path, "地区不合法");
  }
  if (
    !Number.isInteger(yearStart) ||
    !Number.isInteger(yearEnd) ||
    yearStart < 1900 ||
    yearEnd > 2100 ||
    yearStart > yearEnd
  ) {
    backWithError(path, "年代范围不合法");
  }
  if (summary.length > 280) {
    backWithError(path, "摘要不能超过 280 字");
  }
  if (!content) {
    backWithError(path, "主介绍不能为空");
  }
  if (
    status !== "pending" &&
    status !== "published" &&
    status !== "offline"
  ) {
    backWithError(path, "状态仅支持待审核、上架或下线");
  }
  if (aliases.some((alias) => alias.length > 120)) {
    backWithError(path, "单个别名不能超过 120 字");
  }

  let coverImageKey: string | undefined;
  if (cover instanceof File && cover.size > 0) {
    try {
      coverImageKey = (await saveImage(cover, "items")).key;
    } catch (error) {
      backWithError(
        path,
        error instanceof Error ? error.message : "封面更新失败",
      );
    }
  }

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

  revalidatePath("/");
  revalidatePath(`/item/${itemId}`);
  revalidatePath("/admin/items");
  revalidatePath("/me");
  redirect(`${path}?saved=1`);
}

export async function setItemStatusAction(itemId: string, formData: FormData) {
  await requireAdmin();

  const status = String(formData.get("status") ?? "");
  if (status !== "published" && status !== "offline") {
    backWithError("/admin/items", "状态不合法");
  }

  await db
    .update(items)
    .set({
      status,
      ...(status === "published"
        ? { approvedAt: sql`coalesce(${items.approvedAt}, now())` }
        : {}),
    })
    .where(eq(items.id, itemId));

  revalidatePath("/");
  revalidatePath(`/item/${itemId}`);
  revalidatePath("/admin/items");
  revalidatePath("/me");
  redirect(`/admin/items?updated=${status === "published" ? "online" : "offline"}`);
}

export async function mergeItemAction(itemId: string, formData: FormData) {
  await requireAdmin();

  const path = `/admin/items/${itemId}`;
  const targetId = String(formData.get("targetId") ?? "").trim();

  if (!UUID_PATTERN.test(targetId) || targetId === itemId) {
    backWithError(path, "请选择另一个有效条目");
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

      if (!source || !target) throw new Error("条目不存在");
      if (source.mergedIntoId) throw new Error("该条目已经合并");
      if (target.mergedIntoId) throw new Error("目标条目已经被合并");
      if (target.status !== "published") {
        throw new Error("目标条目必须处于上架状态");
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
      path,
      error instanceof Error ? error.message : "合并失败",
    );
  }

  revalidatePath("/");
  revalidatePath(`/item/${itemId}`);
  revalidatePath(`/item/${targetId}`);
  revalidatePath("/admin/items");
  redirect(`/admin/items/${targetId}?merged=1`);
}

export async function commentAction(commentId: string, formData: FormData) {
  await requireAdmin();

  const action = String(formData.get("action") ?? "");

  if (action === "delete") {
    await softDeleteComment(commentId);
  } else if (action === "hidden" || action === "visible") {
    await updateCommentStatus(commentId, action);
  } else {
    redirect("/admin/comments?error=action");
  }

  revalidatePath("/");
  revalidatePath("/admin/comments");
  redirect("/admin/comments?updated=1");
}

export async function reviewSupplementAction(
  supplementId: string,
  formData: FormData,
) {
  await requireAdmin();

  if (!UUID_PATTERN.test(supplementId)) {
    redirect("/admin/supplements?error=id");
  }

  const decision = String(formData.get("decision") ?? "");
  if (decision !== "approve" && decision !== "reject") {
    redirect("/admin/supplements?error=action");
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
    .returning({ itemId: supplements.itemId });

  if (!updated) {
    redirect("/admin/supplements?error=reviewed");
  }

  revalidatePath("/");
  revalidatePath(`/item/${updated.itemId}`);
  revalidatePath("/admin/supplements");
  revalidatePath("/me");
  redirect("/admin/supplements?updated=1");
}

export async function changePasswordAction(formData: FormData) {
  const user = await requireAdmin();

  const path = "/admin/settings";
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!currentPassword) {
    backWithError(path, "请输入当前密码");
  }
  if (newPassword.length < 12 || newPassword.length > 72) {
    backWithError(path, "新密码需为 12–72 位");
  }
  if (newPassword !== confirmPassword) {
    backWithError(path, "两次输入的新密码不一致");
  }

  const [row] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);

  if (!row || !(await verifyPassword(currentPassword, row.passwordHash))) {
    backWithError(path, "当前密码不正确");
  }

  await db
    .update(users)
    .set({ passwordHash: await hashPassword(newPassword), updatedAt: new Date() })
    .where(eq(users.id, user.id));

  redirect(`${path}?ok=1`);
}

export async function postStatusAction(postId: string, formData: FormData) {
  await requireAdmin();

  if (!UUID_PATTERN.test(postId)) {
    redirect("/admin/posts?error=id");
  }

  const status = String(formData.get("status") ?? "");
  if (status !== "visible" && status !== "hidden" && status !== "deleted") {
    redirect("/admin/posts?error=status");
  }

  await db
    .update(posts)
    .set({ status, updatedAt: new Date() })
    .where(eq(posts.id, postId));

  revalidatePath("/plaza");
  revalidatePath(`/plaza/${postId}`);
  revalidatePath("/admin/posts");
  revalidatePath("/me");
  redirect(`/admin/posts?updated=${status}`);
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

export async function resolveReportAction(
  reportId: string,
  formData: FormData,
) {
  const admin = await requireAdmin();

  if (!UUID_PATTERN.test(reportId)) {
    redirect("/admin/reports?error=id");
  }

  const action = String(formData.get("action") ?? "");
  if (
    action !== "hide" &&
    action !== "delete" &&
    action !== "ban" &&
    action !== "dismiss"
  ) {
    redirect("/admin/reports?error=action");
  }

  const [report] = await db
    .select()
    .from(reports)
    .where(eq(reports.id, reportId))
    .limit(1);

  if (!report) {
    redirect("/admin/reports?error=notfound");
  }
  if (report.status !== "pending") {
    redirect("/admin/reports?error=handled");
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

    revalidatePath("/admin/reports");
    redirect("/admin/reports?updated=dismissed");
  }

  if (action === "hide" || action === "delete") {
    if (report.targetType === "user") {
      backWithError("/admin/reports", "用户举报请选择封禁或驳回");
    }

    const changed = await hideOrDeleteTarget(
      report.targetType,
      report.targetId,
      action,
    );
    if (!changed) {
      backWithError("/admin/reports", "目标内容不存在或已被处理");
    }
  } else if (action === "ban") {
    const targets = await loadReportTargets([report]);
    const target = targets.get(
      reportTargetKey(report.targetType, report.targetId),
    );

    if (!target) {
      backWithError("/admin/reports", "目标内容不存在");
    }
    if (target.authorRole === "admin") {
      backWithError("/admin/reports", "不能封禁管理员账号");
    }
    if (target.authorDeletedAt) {
      backWithError("/admin/reports", "该用户已注销，无法封禁");
    }
    if (!target.authorBannedAt) {
      await banUserById(target.authorId, "举报处置：封禁用户");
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

  revalidatePath("/");
  revalidatePath("/plaza");
  revalidatePath("/admin/reports");
  revalidatePath("/admin/posts");
  revalidatePath("/admin/comments");
  revalidatePath("/admin/supplements");
  revalidatePath("/admin/users");
  revalidatePath("/me");
  redirect(`/admin/reports?updated=${action}`);
}

export async function updateFeedbackStatusAction(
  feedbackId: string,
  formData: FormData,
) {
  const admin = await requireAdmin();

  if (!UUID_PATTERN.test(feedbackId)) {
    redirect("/admin/feedback?error=id");
  }

  const status = String(formData.get("status") ?? "");
  if (!isFeedbackStatus(status)) {
    redirect("/admin/feedback?error=status");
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
    redirect("/admin/feedback?error=notfound");
  }

  revalidatePath("/admin/feedback");
  redirect(`/admin/feedback?updated=${status}`);
}

export async function sendMessageAction(formData: FormData) {
  const admin = await requireAdmin();

  const path = "/admin/messages";
  const mode = String(formData.get("mode") ?? "single");
  const username = String(formData.get("username") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();

  if (mode !== "single" && mode !== "broadcast") {
    backWithError(path, "发送方式不合法");
  }
  if (title.length < 1 || title.length > 120) {
    backWithError(path, "标题需为 1–120 字");
  }
  if (content.length < 1 || content.length > 2000) {
    backWithError(path, "正文需为 1–2000 字");
  }

  if (mode === "broadcast") {
    const sent = await broadcastMessage({
      senderId: admin.id,
      title,
      content,
    });
    revalidatePath("/admin/messages");
    revalidatePath("/me");
    redirect(`/admin/messages?sent=broadcast&count=${sent}`);
  }

  if (!username) {
    backWithError(path, "请填写接收人用户名");
  }

  const recipient = await findMessageRecipient(username);
  if (!recipient) {
    backWithError(path, "未找到该用户，或账号已注销");
  }

  await sendMessageToUser({
    userId: recipient.id,
    senderId: admin.id,
    title,
    content,
  });

  revalidatePath("/admin/messages");
  revalidatePath("/me");
  redirect(
    `/admin/messages?sent=single&to=${encodeURIComponent(recipient.username)}`,
  );
}

export async function banUserAction(userId: string, formData: FormData) {
  await requireAdmin();

  if (!UUID_PATTERN.test(userId)) {
    redirect("/admin/users?error=id");
  }

  const action = String(formData.get("action") ?? "");
  if (action !== "ban" && action !== "unban") {
    redirect("/admin/users?error=action");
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
    redirect("/admin/users?error=notfound");
  }
  if (user.role === "admin") {
    backWithError("/admin/users", "不能封禁管理员账号");
  }
  if (user.deletedAt) {
    backWithError("/admin/users", "已注销账号不能封禁或解封");
  }

  if (action === "ban") {
    const reason = String(formData.get("reason") ?? "").trim().slice(0, 200);
    await banUserById(userId, reason || "管理员封禁");
  } else {
    await db
      .update(users)
      .set({ bannedAt: null, bannedReason: null, updatedAt: new Date() })
      .where(eq(users.id, userId));

    revalidatePath("/");
    revalidatePath("/plaza");
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin/reports");
  redirect(`/admin/users?updated=${action}`);
}

