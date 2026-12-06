import { and, count, desc, eq, gte, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import {
  items,
  notifications,
  posts,
  users,
  type NotificationParams,
} from "@/db/schema";
import {
  categoryLabel,
  isCategoryKey,
  type CategoryKey,
} from "@/lib/categories";
import type { Locale } from "@/lib/i18n/config";
import { displayUsername } from "@/lib/user-display";

export type NotificationType =
  | "post_comment"
  | "item_comment"
  | "item_supplement"
  | "post_like"
  | "post_favorite"
  | "item_approved"
  | "item_rejected"
  | "supplement_approved"
  | "supplement_rejected"
  | "report_resolved"
  | "report_dismissed"
  | "account_banned"
  | "account_unbanned"
  | "follow_item_supplement"
  | "follow_category_item"
  | "follow_decade_item";

export type NotificationTargetType =
  | "post"
  | "item"
  | "report"
  | "account";

export type NotificationInput = {
  userId: string;
  type: NotificationType;
  actorId?: string | null;
  targetType: NotificationTargetType;
  targetId?: string | null;
  params?: NotificationParams;
  /** 同类点赞 / 收藏在窗口内合并，避免刷屏。 */
  mergeWindowMinutes?: number;
};

export type NotificationItem = {
  id: string;
  type: NotificationType;
  text: string;
  typeLabel: string;
  href: string;
  readAt: Date | null;
  createdAt: Date;
};

const MERGE_WINDOW_MINUTES = 60;

export function isMergeableNotification(type: NotificationType) {
  return type === "post_like" || type === "post_favorite";
}

export async function createNotification(input: NotificationInput) {
  const {
    userId,
    type,
    actorId = null,
    targetType,
    targetId = null,
    params = {},
    mergeWindowMinutes = MERGE_WINDOW_MINUTES,
  } = input;

  // 自己的行为不通知自己。
  if (actorId && actorId === userId) return null;

  const now = new Date();

  if (isMergeableNotification(type)) {
    const since = new Date(now.getTime() - mergeWindowMinutes * 60 * 1000);
    const [existing] = await db
      .select({
        id: notifications.id,
        actorId: notifications.actorId,
        params: notifications.params,
      })
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.type, type),
          eq(notifications.targetType, targetType),
          targetId
            ? eq(notifications.targetId, targetId)
            : isNull(notifications.targetId),
          gte(notifications.createdAt, since),
        ),
      )
      .orderBy(desc(notifications.createdAt))
      .limit(1);

    if (existing) {
      const previous = existing.params ?? {};
      const actorIds = Array.isArray(previous.actorIds)
        ? previous.actorIds.filter(
            (value): value is string => typeof value === "string",
          )
        : [];
      const nextActorIds =
        actorId && !actorIds.includes(actorId)
          ? [...actorIds, actorId].slice(-50)
          : actorIds;

      await db
        .update(notifications)
        .set({
          actorId: actorId ?? existing.actorId,
          params: {
            ...previous,
            actorIds: nextActorIds,
            count: Math.max(1, nextActorIds.length),
          },
          readAt: null,
          createdAt: now,
        })
        .where(eq(notifications.id, existing.id));

      return existing.id;
    }
  }

  const [created] = await db
    .insert(notifications)
    .values({
      userId,
      type,
      actorId,
      targetType,
      targetId,
      params: {
        ...params,
        count: 1,
        actorIds: actorId ? [actorId] : [],
      },
    })
    .returning({ id: notifications.id });

  return created.id;
}

export async function countUnreadNotifications(userId: string) {
  const [row] = await db
    .select({ total: count() })
    .from(notifications)
    .where(
      and(eq(notifications.userId, userId), isNull(notifications.readAt)),
    );
  return Number(row?.total ?? 0);
}

export async function markNotificationRead(userId: string, id: string) {
  const [updated] = await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(notifications.id, id),
        eq(notifications.userId, userId),
        isNull(notifications.readAt),
      ),
    )
    .returning({ id: notifications.id });
  return Boolean(updated);
}

export async function markAllNotificationsRead(userId: string) {
  const updated = await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(
      and(eq(notifications.userId, userId), isNull(notifications.readAt)),
    )
    .returning({ id: notifications.id });
  return updated.length;
}

export async function findNotification(userId: string, id: string) {
  const [row] = await db
    .select({
      id: notifications.id,
      type: notifications.type,
      targetType: notifications.targetType,
      targetId: notifications.targetId,
      params: notifications.params,
    })
    .from(notifications)
    .where(and(eq(notifications.id, id), eq(notifications.userId, userId)))
    .limit(1);
  return row ?? null;
}

export async function listUserNotifications(
  userId: string,
  locale: Locale,
  limit = 100,
): Promise<NotificationItem[]> {
  const rows = await db
    .select({
      id: notifications.id,
      type: notifications.type,
      targetType: notifications.targetType,
      targetId: notifications.targetId,
      params: notifications.params,
      readAt: notifications.readAt,
      createdAt: notifications.createdAt,
      actorUsername: users.username,
      actorDeletedAt: users.deletedAt,
    })
    .from(notifications)
    .leftJoin(users, eq(notifications.actorId, users.id))
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);

  const itemIds = [
    ...new Set(
      rows
        .filter((row) => row.targetType === "item" && row.targetId)
        .map((row) => row.targetId as string),
    ),
  ];
  const postIds = [
    ...new Set(
      rows
        .filter((row) => row.targetType === "post" && row.targetId)
        .map((row) => row.targetId as string),
    ),
  ];

  const [itemRows, postRows] = await Promise.all([
    itemIds.length
      ? db
          .select({
            id: items.id,
            title: items.title,
            titleEn: items.titleEn,
            titleZhTw: items.titleZhTw,
          })
          .from(items)
          .where(inArray(items.id, itemIds))
      : Promise.resolve([]),
    postIds.length
      ? db
          .select({ id: posts.id, title: posts.title })
          .from(posts)
          .where(inArray(posts.id, postIds))
      : Promise.resolve([]),
  ]);

  const itemTitles = new Map(
    itemRows.map((item) => [
      item.id,
      localizeItemTitle(item, locale),
    ]),
  );
  const postTitles = new Map(postRows.map((post) => [post.id, post.title]));

  return rows.map((row) => {
    const targetTitle =
      row.targetType === "item" && row.targetId
        ? itemTitles.get(row.targetId)
        : row.targetType === "post" && row.targetId
          ? postTitles.get(row.targetId)
          : undefined;

    return {
      id: row.id,
      type: row.type,
      text: renderNotificationText(
        {
          type: row.type,
          params: row.params,
          actorUsername: row.actorUsername,
          actorDeletedAt: row.actorDeletedAt,
          targetTitle,
        },
        locale,
      ),
      typeLabel: NOTIFICATION_COPY[locale].labels[row.type],
      href: notificationHref(row),
      readAt: row.readAt,
      createdAt: row.createdAt,
    };
  });
}

function localizeItemTitle(
  item: { title: string; titleEn: string | null; titleZhTw: string | null },
  locale: Locale,
) {
  if (locale === "zh-tw") return item.titleZhTw ?? item.title;
  if (locale === "en") return item.titleEn ?? item.title;
  return item.title;
}

function targetPhrase(locale: Locale, title: string | undefined) {
  if (!title) return "";
  return locale === "en" ? ` “${title}”` : `「${title}」`;
}

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function actorLabel(
  locale: Locale,
  username: string | null | undefined,
  deletedAt: Date | null | undefined,
  count: number,
) {
  const copy = NOTIFICATION_COPY[locale];
  const name = username
    ? displayUsername(username, deletedAt, locale)
    : copy.unknownActor;
  if (count <= 1) return name;
  return format(copy.actorCount, {
    actor: name,
    count,
    others: Math.max(0, count - 1),
  });
}

function followScopeLabel(
  locale: Locale,
  params: NotificationParams | null | undefined,
) {
  const key = typeof params?.followKey === "string" ? params.followKey : "";
  if (!key) return "";

  if (
    params?.followScope === "category" &&
    isCategoryKey(key)
  ) {
    return categoryLabel(key as CategoryKey, locale);
  }

  return `${key}s`;
}

export function renderNotificationText(
  input: {
    type: NotificationType;
    params: NotificationParams | null | undefined;
    actorUsername: string | null | undefined;
    actorDeletedAt: Date | null | undefined;
    targetTitle?: string;
  },
  locale: Locale,
) {
  const copy = NOTIFICATION_COPY[locale];
  const params = input.params ?? {};
  const target = targetPhrase(locale, input.targetTitle);
  const count = Math.max(1, Number(params.count ?? 1));
  const actor = actorLabel(
    locale,
    input.actorUsername,
    input.actorDeletedAt,
    count,
  );
  const followScope = followScopeLabel(locale, params);

  if (input.type === "post_comment") {
    return format(copy.post_comment, { actor, target });
  }
  if (input.type === "item_comment") {
    return format(copy.item_comment, { actor, target });
  }
  if (input.type === "item_supplement") {
    return format(copy.item_supplement, { actor, target });
  }
  if (input.type === "post_like") {
    return format(copy.post_like, { actor, target });
  }
  if (input.type === "post_favorite") {
    return format(copy.post_favorite, { actor, target });
  }
  if (input.type === "item_approved") {
    return format(copy.item_approved, { target });
  }
  if (input.type === "item_rejected") {
    return format(copy.item_rejected, { target });
  }
  if (input.type === "supplement_approved") {
    return format(copy.supplement_approved, { target });
  }
  if (input.type === "supplement_rejected") {
    return format(copy.supplement_rejected, { target });
  }
  if (input.type === "follow_item_supplement") {
    return format(copy.follow_item_supplement, { target });
  }
  if (input.type === "follow_category_item") {
    return format(copy.follow_category_item, { target, scope: followScope });
  }
  if (input.type === "follow_decade_item") {
    return format(copy.follow_decade_item, { target, scope: followScope });
  }
  if (input.type === "report_resolved") {
    return format(copy.report_resolved, {
      action: copy.reportActions[params.action ?? ""] ?? copy.reportActions.handled,
    });
  }
  if (input.type === "report_dismissed") {
    return copy.report_dismissed;
  }
  if (input.type === "account_banned") {
    return copy.account_banned;
  }
  return copy.account_unbanned;
}

export function notificationHref(row: {
  type: NotificationType;
  targetType: string;
  targetId: string | null;
  params: NotificationParams | null | undefined;
}) {
  const params = row.params ?? {};

  if (row.type === "account_banned" || row.type === "account_unbanned") {
    return "/me";
  }

  if (
    row.type === "item_rejected" ||
    row.type === "supplement_rejected"
  ) {
    return row.type === "item_rejected" ? "/me/submissions" : "/me/supplements";
  }

  if (row.targetType === "report") {
    const path = typeof params.path === "string" ? params.path : "";
    return path.startsWith("/") ? path : "/me/inbox";
  }

  if (row.targetType === "item" && row.targetId) {
    const anchor =
      row.type === "item_comment"
        ? "#comments"
        : row.type === "item_supplement" ||
            row.type === "supplement_approved" ||
            row.type === "follow_item_supplement"
          ? "#supplements"
          : "";
    return `/item/${row.targetId}${anchor}`;
  }

  if (row.targetType === "post" && row.targetId) {
    return `/plaza/${row.targetId}`;
  }

  return "/me/inbox";
}

type NotificationCopy = {
  labels: Record<NotificationType, string>;
  actorCount: string;
  unknownActor: string;
  post_comment: string;
  item_comment: string;
  item_supplement: string;
  post_like: string;
  post_favorite: string;
  item_approved: string;
  item_rejected: string;
  supplement_approved: string;
  supplement_rejected: string;
  follow_item_supplement: string;
  follow_category_item: string;
  follow_decade_item: string;
  report_resolved: string;
  report_dismissed: string;
  account_banned: string;
  account_unbanned: string;
  reportActions: Record<string, string>;
};

export const NOTIFICATION_COPY: Record<Locale, NotificationCopy> = {
  "zh-cn": {
    labels: {
      post_comment: "帖子评论",
      item_comment: "条目评论",
      item_supplement: "条目补充",
      post_like: "我也记得",
      post_favorite: "收进旧藏",
      item_approved: "投稿通过",
      item_rejected: "投稿驳回",
      supplement_approved: "补充通过",
      supplement_rejected: "补充驳回",
      report_resolved: "举报处理",
      report_dismissed: "举报驳回",
      account_banned: "账号封禁",
      account_unbanned: "账号解封",
      follow_item_supplement: "追更补充",
      follow_category_item: "分类上新",
      follow_decade_item: "年代上新",
    },
    actorCount: "{actor} 等 {count} 人",
    unknownActor: "有人",
    post_comment: "{actor} 评论了你的广场帖子{target}",
    item_comment: "{actor} 评论了你投稿的条目{target}",
    item_supplement: "{actor} 在你投稿的条目{target}下提交了补充",
    post_like: "{actor} 给你的广场帖子{target}点了「我也记得」",
    post_favorite: "{actor} 把你的广场帖子{target}收进了旧藏",
    item_approved: "你投稿的条目{target}已通过审核，现已公开",
    item_rejected: "你投稿的条目{target}被驳回，暂未公开",
    supplement_approved: "你为条目{target}提交的补充已通过审核，已公开展示",
    supplement_rejected: "你为条目{target}提交的补充被驳回，不会公开展示",
    follow_item_supplement: "你追的条目{target}有新的补充",
    follow_category_item: "你追的分类「{scope}」新增了条目{target}",
    follow_decade_item: "你追的年代「{scope}」新增了条目{target}",
    report_resolved: "你提交的举报已有处理结果：{action}",
    report_dismissed: "你提交的举报经核查后未通过，已驳回",
    account_banned: "你的账号已被封禁，如有疑问请联系管理员",
    account_unbanned: "你的账号已解封，可以正常登录了",
    reportActions: {
      hide: "内容已隐藏",
      delete: "内容已删除",
      ban: "作者已封禁",
      handled: "已处理",
    },
  },
  "zh-tw": {
    labels: {
      post_comment: "貼文留言",
      item_comment: "條目留言",
      item_supplement: "條目補充",
      post_like: "我也記得",
      post_favorite: "收進舊藏",
      item_approved: "投稿通過",
      item_rejected: "投稿駁回",
      supplement_approved: "補充通過",
      supplement_rejected: "補充駁回",
      report_resolved: "檢舉處理",
      report_dismissed: "檢舉駁回",
      account_banned: "帳號封禁",
      account_unbanned: "帳號解封",
      follow_item_supplement: "追更補充",
      follow_category_item: "分類上新",
      follow_decade_item: "年代上新",
    },
    actorCount: "{actor} 等 {count} 人",
    unknownActor: "有人",
    post_comment: "{actor} 留言在你的廣場貼文{target}",
    item_comment: "{actor} 留言在你投稿的條目{target}",
    item_supplement: "{actor} 在你投稿的條目{target}下提交了補充",
    post_like: "{actor} 給你的廣場貼文{target}點了「我也記得」",
    post_favorite: "{actor} 把你的廣場貼文{target}收進了舊藏",
    item_approved: "你投稿的條目{target}已通過審核，現已公開",
    item_rejected: "你投稿的條目{target}被駁回，暫未公開",
    supplement_approved: "你為條目{target}提交的補充已通過審核，已公開展示",
    supplement_rejected: "你為條目{target}提交的補充被駁回，不會公開展示",
    follow_item_supplement: "你追的條目{target}有新的補充",
    follow_category_item: "你追的分類「{scope}」新增了條目{target}",
    follow_decade_item: "你追的年代「{scope}」新增了條目{target}",
    report_resolved: "你提交的檢舉已有處理結果：{action}",
    report_dismissed: "你提交的檢舉經核查後未通過，已駁回",
    account_banned: "你的帳號已被封禁，如有疑問請聯絡管理員",
    account_unbanned: "你的帳號已解封，可以正常登入了",
    reportActions: {
      hide: "內容已隱藏",
      delete: "內容已刪除",
      ban: "作者已封禁",
      handled: "已處理",
    },
  },
  en: {
    labels: {
      post_comment: "Post comment",
      item_comment: "Entry comment",
      item_supplement: "Entry supplement",
      post_like: "Remembered",
      post_favorite: "Saved",
      item_approved: "Submission approved",
      item_rejected: "Submission rejected",
      supplement_approved: "Supplement approved",
      supplement_rejected: "Supplement rejected",
      report_resolved: "Report handled",
      report_dismissed: "Report dismissed",
      account_banned: "Account banned",
      account_unbanned: "Account restored",
      follow_item_supplement: "Followed entry update",
      follow_category_item: "New in a followed category",
      follow_decade_item: "New in a followed decade",
    },
    actorCount: "{actor} and {others} others",
    unknownActor: "Someone",
    post_comment: "{actor} commented on your plaza post{target}",
    item_comment: "{actor} commented on the entry you submitted{target}",
    item_supplement: "{actor} added a supplement to the entry you submitted{target}",
    post_like: "{actor} marked your plaza post{target} as “I remember it”",
    post_favorite: "{actor} saved your plaza post{target}",
    item_approved: "Your submission{target} was approved and is now public",
    item_rejected: "Your submission{target} was rejected and remains private",
    supplement_approved:
      "Your supplement for the entry{target} was approved and is now public",
    supplement_rejected:
      "Your supplement for the entry{target} was rejected and will stay hidden",
    follow_item_supplement:
      "There is a new supplement on the entry you follow{target}",
    follow_category_item:
      "A new entry{target} was added to the {scope} category you follow",
    follow_decade_item:
      "A new entry{target} was added to the {scope} decade you follow",
    report_resolved: "Your report has been handled: {action}",
    report_dismissed: "Your report was reviewed and dismissed",
    account_banned:
      "Your account has been banned. Contact an admin if you have questions.",
    account_unbanned: "Your account has been restored. You can log in again.",
    reportActions: {
      hide: "Content hidden",
      delete: "Content deleted",
      ban: "Author banned",
      handled: "Handled",
    },
  },
};
