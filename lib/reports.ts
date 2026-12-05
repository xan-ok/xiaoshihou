import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  comments,
  items,
  postComments,
  posts,
  supplements,
  users,
} from "@/db/schema";
import type { Locale, LocalizedCopy } from "./i18n/config";

export type ReportTargetType =
  | "post"
  | "item"
  | "item_comment"
  | "post_comment"
  | "supplement"
  | "user";

export const REPORT_TARGET_TYPES: ReportTargetType[] = [
  "post",
  "item",
  "item_comment",
  "post_comment",
  "supplement",
  "user",
];

export const REPORT_TARGET_LABELS: Record<
  ReportTargetType,
  LocalizedCopy<string>
> = {
  post: { "zh-cn": "帖子", "zh-tw": "貼文", en: "Post" },
  item: { "zh-cn": "条目", "zh-tw": "條目", en: "Entry" },
  item_comment: { "zh-cn": "评论", "zh-tw": "評論", en: "Comment" },
  post_comment: {
    "zh-cn": "帖子评论",
    "zh-tw": "貼文評論",
    en: "Post comment",
  },
  supplement: { "zh-cn": "补充", "zh-tw": "補充", en: "Supplement" },
  user: { "zh-cn": "用户", "zh-tw": "使用者", en: "User" },
};

export const REPORT_REASONS = [
  {
    value: "spam",
    label: {
      "zh-cn": "垃圾广告或引流",
      "zh-tw": "垃圾廣告或引流",
      en: "Spam or promotion",
    },
  },
  {
    value: "abuse",
    label: {
      "zh-cn": "辱骂、攻击或骚扰",
      "zh-tw": "辱罵、攻擊或騷擾",
      en: "Abuse, attacks, or harassment",
    },
  },
  {
    value: "porn",
    label: {
      "zh-cn": "色情或低俗内容",
      "zh-tw": "色情或低俗內容",
      en: "Pornographic or vulgar content",
    },
  },
  {
    value: "illegal",
    label: {
      "zh-cn": "违法或危险信息",
      "zh-tw": "違法或危險資訊",
      en: "Illegal or dangerous information",
    },
  },
  {
    value: "minor",
    label: {
      "zh-cn": "涉及未成年人安全",
      "zh-tw": "涉及未成年人安全",
      en: "Risk to minors",
    },
  },
  {
    value: "privacy",
    label: {
      "zh-cn": "泄露个人隐私",
      "zh-tw": "洩露個人隱私",
      en: "Privacy leak",
    },
  },
  { value: "other", label: { "zh-cn": "其他", "zh-tw": "其他", en: "Other" } },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["value"];

export function isReportTargetType(value: string): value is ReportTargetType {
  return (REPORT_TARGET_TYPES as string[]).includes(value);
}

export function isReportReason(value: string): value is ReportReason {
  return REPORT_REASONS.some((reason) => reason.value === value);
}

export function reportReasonLabel(value: string, locale: Locale = "zh-cn") {
  const found = REPORT_REASONS.find((reason) => reason.value === value);
  return found?.label[locale] ?? value;
}

export function reportTargetTypeLabel(
  value: string,
  locale: Locale = "zh-cn",
) {
  return isReportTargetType(value)
    ? REPORT_TARGET_LABELS[value][locale]
    : value;
}

export type ReportTarget = {
  key: string;
  type: ReportTargetType;
  id: string;
  label: string;
  excerpt: string;
  href: string;
  status: string;
  authorId: string;
  authorUsername: string;
  authorRole: string;
  authorDeletedAt: Date | null;
  authorBannedAt: Date | null;
};

export function reportTargetKey(type: string, id: string) {
  return `${type}:${id}`;
}

const EMPTY_TEXT = {
  "zh-cn": "（无文字内容）",
  "zh-tw": "（無文字內容）",
  en: "(No text content)",
} as const;

const TARGET_PREFIX = {
  item_comment: { "zh-cn": "评论", "zh-tw": "評論", en: "Comment" },
  post_comment: { "zh-cn": "帖子评论", "zh-tw": "貼文評論", en: "Post comment" },
  supplement: { "zh-cn": "补充", "zh-tw": "補充", en: "Supplement" },
} as const;

function excerpt(value: string, locale: Locale) {
  return value.replace(/\s+/g, " ").trim().slice(0, 120) || EMPTY_TEXT[locale];
}

export async function loadReportTargets(
  rows: { targetType: string; targetId: string }[],
  locale: Locale = "zh-cn",
) {
  const idsByType = new Map<ReportTargetType, Set<string>>();
  for (const row of rows) {
    if (!isReportTargetType(row.targetType)) continue;
    const set = idsByType.get(row.targetType) ?? new Set<string>();
    set.add(row.targetId);
    idsByType.set(row.targetType, set);
  }

  const postIds = [...(idsByType.get("post") ?? [])];
  const itemIds = [...(idsByType.get("item") ?? [])];
  const itemCommentIds = [...(idsByType.get("item_comment") ?? [])];
  const postCommentIds = [...(idsByType.get("post_comment") ?? [])];
  const supplementIds = [...(idsByType.get("supplement") ?? [])];
  const userIds = [...(idsByType.get("user") ?? [])];

  const [
    postRows,
    itemRows,
    itemCommentRows,
    postCommentRows,
    supplementRows,
    userRows,
  ] = await Promise.all([
      postIds.length > 0
        ? db
            .select({
              id: posts.id,
              title: posts.title,
              content: posts.content,
              status: posts.status,
              authorId: users.id,
              username: users.username,
              role: users.role,
              deletedAt: users.deletedAt,
              bannedAt: users.bannedAt,
            })
            .from(posts)
            .innerJoin(users, eq(posts.authorId, users.id))
            .where(inArray(posts.id, postIds))
        : [],
      itemIds.length > 0
        ? db
            .select({
              id: items.id,
              title: items.title,
              content: items.content,
              status: items.status,
              authorId: users.id,
              username: users.username,
              role: users.role,
              deletedAt: users.deletedAt,
              bannedAt: users.bannedAt,
            })
            .from(items)
            .innerJoin(users, eq(items.createdBy, users.id))
            .where(inArray(items.id, itemIds))
        : [],
      itemCommentIds.length > 0
        ? db
            .select({
              id: comments.id,
              content: comments.content,
              status: comments.status,
              authorId: users.id,
              username: users.username,
              role: users.role,
              deletedAt: users.deletedAt,
              bannedAt: users.bannedAt,
              itemId: items.id,
              itemTitle: items.title,
            })
            .from(comments)
            .innerJoin(users, eq(comments.userId, users.id))
            .innerJoin(items, eq(comments.itemId, items.id))
            .where(inArray(comments.id, itemCommentIds))
        : [],
      postCommentIds.length > 0
        ? db
            .select({
              id: postComments.id,
              content: postComments.content,
              status: postComments.status,
              authorId: users.id,
              username: users.username,
              role: users.role,
              deletedAt: users.deletedAt,
              bannedAt: users.bannedAt,
              postId: posts.id,
              postTitle: posts.title,
            })
            .from(postComments)
            .innerJoin(users, eq(postComments.userId, users.id))
            .innerJoin(posts, eq(postComments.postId, posts.id))
            .where(inArray(postComments.id, postCommentIds))
        : [],
      supplementIds.length > 0
        ? db
            .select({
              id: supplements.id,
              content: supplements.content,
              status: supplements.status,
              authorId: users.id,
              username: users.username,
              role: users.role,
              deletedAt: users.deletedAt,
              bannedAt: users.bannedAt,
              itemId: items.id,
              itemTitle: items.title,
            })
            .from(supplements)
            .innerJoin(users, eq(supplements.userId, users.id))
            .innerJoin(items, eq(supplements.itemId, items.id))
            .where(inArray(supplements.id, supplementIds))
        : [],
      userIds.length > 0
        ? db
            .select({
              id: users.id,
              username: users.username,
              role: users.role,
              deletedAt: users.deletedAt,
              bannedAt: users.bannedAt,
            })
            .from(users)
            .where(inArray(users.id, userIds))
        : [],
    ]);

  const targets = new Map<string, ReportTarget>();

  for (const row of postRows) {
    targets.set(reportTargetKey("post", row.id), {
      key: reportTargetKey("post", row.id),
      type: "post",
      id: row.id,
      label: row.title,
      excerpt: excerpt(row.content, locale),
      href: `/plaza/${row.id}`,
      status: row.status,
      authorId: row.authorId,
      authorUsername: row.username,
      authorRole: row.role,
      authorDeletedAt: row.deletedAt,
      authorBannedAt: row.bannedAt,
    });
  }

  for (const row of itemRows) {
    targets.set(reportTargetKey("item", row.id), {
      key: reportTargetKey("item", row.id),
      type: "item",
      id: row.id,
      label: row.title,
      excerpt: excerpt(row.content, locale),
      href: `/item/${row.id}`,
      status: row.status,
      authorId: row.authorId,
      authorUsername: row.username,
      authorRole: row.role,
      authorDeletedAt: row.deletedAt,
      authorBannedAt: row.bannedAt,
    });
  }

  for (const row of itemCommentRows) {
    targets.set(reportTargetKey("item_comment", row.id), {
      key: reportTargetKey("item_comment", row.id),
      type: "item_comment",
      id: row.id,
      label: `${TARGET_PREFIX.item_comment[locale]} · ${row.itemTitle}`,
      excerpt: excerpt(row.content, locale),
      href: `/item/${row.itemId}#comments`,
      status: row.status,
      authorId: row.authorId,
      authorUsername: row.username,
      authorRole: row.role,
      authorDeletedAt: row.deletedAt,
      authorBannedAt: row.bannedAt,
    });
  }

  for (const row of postCommentRows) {
    targets.set(reportTargetKey("post_comment", row.id), {
      key: reportTargetKey("post_comment", row.id),
      type: "post_comment",
      id: row.id,
      label: `${TARGET_PREFIX.post_comment[locale]} · ${row.postTitle}`,
      excerpt: excerpt(row.content, locale),
      href: `/plaza/${row.postId}#comments`,
      status: row.status,
      authorId: row.authorId,
      authorUsername: row.username,
      authorRole: row.role,
      authorDeletedAt: row.deletedAt,
      authorBannedAt: row.bannedAt,
    });
  }

  for (const row of supplementRows) {
    targets.set(reportTargetKey("supplement", row.id), {
      key: reportTargetKey("supplement", row.id),
      type: "supplement",
      id: row.id,
      label: `${TARGET_PREFIX.supplement[locale]} · ${row.itemTitle}`,
      excerpt: excerpt(row.content, locale),
      href: `/item/${row.itemId}#supplements`,
      status: row.status,
      authorId: row.authorId,
      authorUsername: row.username,
      authorRole: row.role,
      authorDeletedAt: row.deletedAt,
      authorBannedAt: row.bannedAt,
    });
  }

  for (const row of userRows) {
    targets.set(reportTargetKey("user", row.id), {
      key: reportTargetKey("user", row.id),
      type: "user",
      id: row.id,
      label: row.username,
      excerpt: row.deletedAt
        ? { "zh-cn": "已注销用户", "zh-tw": "已註銷使用者", en: "Deleted user" }[
            locale
          ]
        : row.bannedAt
          ? { "zh-cn": "已封禁用户", "zh-tw": "已封禁使用者", en: "Banned user" }[
              locale
            ]
          : { "zh-cn": "正常用户", "zh-tw": "正常使用者", en: "Active user" }[
              locale
            ],
      href: `/u/${encodeURIComponent(row.username)}`,
      status: row.deletedAt ? "deleted" : row.bannedAt ? "banned" : "active",
      authorId: row.id,
      authorUsername: row.username,
      authorRole: row.role,
      authorDeletedAt: row.deletedAt,
      authorBannedAt: row.bannedAt,
    });
  }

  return targets;
}

export async function findReportableTarget(
  type: ReportTargetType,
  id: string,
  locale: Locale = "zh-cn",
) {
  const targets = await loadReportTargets(
    [{ targetType: type, targetId: id }],
    locale,
  );
  const target = targets.get(reportTargetKey(type, id));
  if (!target) return null;

  if (type === "user") {
    if (target.authorDeletedAt || target.authorBannedAt) return null;
    return target;
  }

  if (type === "item") {
    return target.status === "published" ? target : null;
  }

  return target.status === "visible" ? target : null;
}
