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

export const REPORT_TARGET_LABELS: Record<ReportTargetType, string> = {
  post: "帖子",
  item: "条目",
  item_comment: "评论",
  post_comment: "帖子评论",
  supplement: "补充",
  user: "用户",
};

export const REPORT_REASONS = [
  { value: "spam", label: "垃圾广告或引流" },
  { value: "abuse", label: "辱骂、攻击或骚扰" },
  { value: "porn", label: "色情或低俗内容" },
  { value: "illegal", label: "违法或危险信息" },
  { value: "minor", label: "涉及未成年人安全" },
  { value: "privacy", label: "泄露个人隐私" },
  { value: "other", label: "其他" },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["value"];

const REASON_LABELS = new Map<string, string>(
  REPORT_REASONS.map((reason) => [reason.value, reason.label]),
);

export function isReportTargetType(value: string): value is ReportTargetType {
  return (REPORT_TARGET_TYPES as string[]).includes(value);
}

export function isReportReason(value: string): value is ReportReason {
  return REASON_LABELS.has(value);
}

export function reportReasonLabel(value: string) {
  return REASON_LABELS.get(value) ?? value;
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

function excerpt(value: string) {
  return value.replace(/\s+/g, " ").trim().slice(0, 120) || "（无文字内容）";
}

export async function loadReportTargets(
  rows: { targetType: string; targetId: string }[],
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
      excerpt: excerpt(row.content),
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
      excerpt: excerpt(row.content),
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
      label: `评论 · ${row.itemTitle}`,
      excerpt: excerpt(row.content),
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
      label: `帖子评论 · ${row.postTitle}`,
      excerpt: excerpt(row.content),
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
      label: `补充 · ${row.itemTitle}`,
      excerpt: excerpt(row.content),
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
      excerpt: row.deletedAt ? "已注销用户" : row.bannedAt ? "已封禁用户" : "正常用户",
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
) {
  const targets = await loadReportTargets([{ targetType: type, targetId: id }]);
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
