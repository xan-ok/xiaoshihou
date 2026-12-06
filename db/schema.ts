import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["user", "admin"]);

export const itemCategory = pgEnum("item_category", [
  "used",
  "play",
  "eat",
  "watch",
]);

export const itemStatus = pgEnum("item_status", [
  "draft",
  "pending",
  "published",
  "offline",
]);

export const itemRegion = pgEnum("item_region", [
  "mainland",
  "hong_kong",
  "taiwan",
  "usa",
  "japan",
  "uk",
  "korea",
  "southeast_asia",
  "other",
]);

export const contentStatus = pgEnum("content_status", [
  "visible",
  "hidden",
  "deleted",
]);

export const reportTargetType = pgEnum("report_target_type", [
  "post",
  "item",
  "item_comment",
  "post_comment",
  "supplement",
  "user",
]);

export const reportStatus = pgEnum("report_status", [
  "pending",
  "resolved",
  "dismissed",
]);

export const feedbackType = pgEnum("feedback_type", [
  "bug",
  "suggestion",
  "content",
  "account",
  "other",
]);

export const feedbackStatus = pgEnum("feedback_status", [
  "pending",
  "processing",
  "resolved",
]);

export const notificationType = pgEnum("notification_type", [
  "post_comment",
  "item_comment",
  "item_supplement",
  "post_like",
  "post_favorite",
  "item_approved",
  "item_rejected",
  "supplement_approved",
  "supplement_rejected",
  "report_resolved",
  "report_dismissed",
  "account_banned",
  "account_unbanned",
  "follow_item_supplement",
  "follow_category_item",
  "follow_decade_item",
]);

export const followTargetType = pgEnum("follow_target_type", [
  "item",
  "category",
  "decade",
]);

/** 通知只存类型、触发人、目标对象与参数；文案在读取时按收件人语言渲染。 */
export type NotificationParams = {
  count?: number;
  actorIds?: string[];
  action?: string;
  path?: string;
  commentId?: string;
  supplementId?: string;
  itemId?: string;
  postId?: string;
  /** 追更通知：category / decade。 */
  followScope?: string;
  /** 追更对象 key：分类 key 或年代数字。 */
  followKey?: string;
};

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
};

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    username: varchar("username", { length: 32 }).notNull(),
    email: varchar("email", { length: 254 }),
    passwordHash: text("password_hash").notNull(),
    role: userRole("role").notNull().default("user"),
    bio: text("bio"),
    avatarKey: text("avatar_key"),
    // 仅用于生成年代标签，不对外公开具体生日
    birthday: date("birthday"),
    // 注册时同意的协议版本与时间
    termsVersion: varchar("terms_version", { length: 20 }),
    privacyVersion: varchar("privacy_version", { length: 20 }),
    consentAt: timestamp("consent_at", { withTimezone: true }),
    // 封禁：非空即禁止登录，名下公开内容在公开页隐藏
    bannedAt: timestamp("banned_at", { withTimezone: true }),
    bannedReason: text("banned_reason"),
    // 自助注销：非空即禁止登录，个人资料清除，公开内容保留并匿名展示
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("users_username_lower_idx").on(sql`lower(${t.username})`),
    uniqueIndex("users_email_lower_idx").on(sql`lower(${t.email})`),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: varchar("ip_address", { length: 64 }),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("sessions_token_hash_idx").on(t.tokenHash),
    index("sessions_user_id_idx").on(t.userId),
    index("sessions_expires_at_idx").on(t.expiresAt),
  ],
);

export const items = pgTable(
  "items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 120 }).notNull(),
    // 种子条目三语标题；用户投稿留空，按原语言展示
    titleEn: varchar("title_en", { length: 120 }),
    titleZhTw: varchar("title_zh_tw", { length: 120 }),
    category: itemCategory("category").notNull(),
    region: itemRegion("region").notNull().default("mainland"),
    yearStart: integer("year_start").notNull(),
    yearEnd: integer("year_end").notNull(),
    summary: varchar("summary", { length: 280 }),
    summaryEn: varchar("summary_en", { length: 280 }),
    summaryZhTw: varchar("summary_zh_tw", { length: 280 }),
    content: text("content").notNull().default(""),
    // 列名保留历史命名，实际存 OSS object key
    coverImageKey: text("cover_image_url"),
    // 种子条目的 AI 生成封面标识；用户上传内容保持 false
    coverIsAiGenerated: boolean("cover_is_ai_generated").notNull().default(false),
    status: itemStatus("status").notNull().default("draft"),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    mergedIntoId: uuid("merged_into_id").references(
      (): AnyPgColumn => items.id,
      { onDelete: "set null" },
    ),
    commentCount: integer("comment_count").notNull().default(0),
    viewCount: integer("view_count").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index("items_status_category_year_idx").on(
      t.status,
      t.category,
      t.yearStart,
    ),
    index("items_status_region_year_idx").on(
      t.status,
      t.region,
      t.yearStart,
    ),
    index("items_merged_into_idx").on(t.mergedIntoId),
    check("items_year_range_check", sql`${t.yearStart} <= ${t.yearEnd}`),
    check(
      "items_year_bounds_check",
      sql`${t.yearStart} >= 1900 and ${t.yearEnd} <= 2100`,
    ),
    check("items_comment_count_check", sql`${t.commentCount} >= 0`),
  ],
);

export const itemAliases = pgTable(
  "item_aliases",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    alias: varchar("alias", { length: 120 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("item_aliases_item_alias_idx").on(t.itemId, t.alias),
    index("item_aliases_alias_idx").on(t.alias),
  ],
);

export const itemImages = pgTable(
  "item_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    // 列名保留历史命名，实际存 OSS object key
    key: text("url").notNull(),
    width: integer("width"),
    height: integer("height"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("item_images_item_sort_idx").on(t.itemId, t.sortOrder)],
);

export const tags = pgTable(
  "tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 40 }).notNull(),
    slug: varchar("slug", { length: 60 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("tags_name_idx").on(t.name),
    uniqueIndex("tags_slug_idx").on(t.slug),
  ],
);

export const itemTags = pgTable(
  "item_tags",
  {
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.itemId, t.tagId] }),
    index("item_tags_tag_id_idx").on(t.tagId),
  ],
);

export const supplements = pgTable(
  "supplements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    content: text("content").notNull(),
    status: contentStatus("status").notNull().default("visible"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("supplements_item_created_idx").on(t.itemId, t.createdAt.desc()),
  ],
);

export const supplementImages = pgTable(
  "supplement_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    supplementId: uuid("supplement_id")
      .notNull()
      .references(() => supplements.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    width: integer("width"),
    height: integer("height"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("supplement_images_supplement_sort_idx").on(
      t.supplementId,
      t.sortOrder,
    ),
  ],
);

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    content: text("content").notNull(),
    status: contentStatus("status").notNull().default("visible"),
    ...timestamps,
  },
  (t) => [
    index("comments_item_created_idx").on(t.itemId, t.createdAt.desc()),
    index("comments_status_idx").on(t.status),
  ],
);

export const commentImages = pgTable(
  "comment_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    commentId: uuid("comment_id")
      .notNull()
      .references(() => comments.id, { onDelete: "cascade" }),
    // 列名保留历史命名，实际存本地相对 key
    key: text("url").notNull(),
    width: integer("width"),
    height: integer("height"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("comment_images_comment_sort_idx").on(t.commentId, t.sortOrder),
  ],
);

export const itemRatings = pgTable(
  "item_ratings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    score: integer("score").notNull(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("item_ratings_item_user_idx").on(t.itemId, t.userId),
    index("item_ratings_item_idx").on(t.itemId),
    check(
      "item_ratings_score_check",
      sql`${t.score} >= 1 and ${t.score} <= 10`,
    ),
  ],
);

export const itemFavorites = pgTable(
  "item_favorites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("item_favorites_item_user_idx").on(t.itemId, t.userId),
    index("item_favorites_user_created_idx").on(t.userId, t.createdAt),
  ],
);

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 120 }).notNull(),
    content: text("content").notNull().default(""),
    status: contentStatus("status").notNull().default("visible"),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    viewCount: integer("view_count").notNull().default(0),
    likeCount: integer("like_count").notNull().default(0),
    favoriteCount: integer("favorite_count").notNull().default(0),
    commentCount: integer("comment_count").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index("posts_status_created_idx").on(t.status, t.createdAt),
    index("posts_author_created_idx").on(t.authorId, t.createdAt),
    check("posts_view_count_check", sql`${t.viewCount} >= 0`),
    check("posts_like_count_check", sql`${t.likeCount} >= 0`),
    check("posts_favorite_count_check", sql`${t.favoriteCount} >= 0`),
    check("posts_comment_count_check", sql`${t.commentCount} >= 0`),
  ],
);

export const postImages = pgTable(
  "post_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    key: text("url").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("post_images_post_sort_idx").on(t.postId, t.sortOrder)],
);

export const postLikes = pgTable(
  "post_likes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("post_likes_post_user_idx").on(t.postId, t.userId),
    index("post_likes_post_created_idx").on(t.postId, t.createdAt),
  ],
);

export const postFavorites = pgTable(
  "post_favorites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("post_favorites_post_user_idx").on(t.postId, t.userId),
    index("post_favorites_user_created_idx").on(t.userId, t.createdAt),
  ],
);

export const postComments = pgTable(
  "post_comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    status: contentStatus("status").notNull().default("visible"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("post_comments_post_created_idx").on(t.postId, t.createdAt),
    index("post_comments_user_created_idx").on(t.userId, t.createdAt),
  ],
);

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reporterId: uuid("reporter_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    targetType: reportTargetType("target_type").notNull(),
    // 多态目标 ID，不设外键，由业务层按 targetType 校验
    targetId: uuid("target_id").notNull(),
    reason: varchar("reason", { length: 40 }).notNull(),
    detail: text("detail").notNull(),
    status: reportStatus("status").notNull().default("pending"),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    resolvedBy: uuid("resolved_by").references(() => users.id, {
      onDelete: "set null",
    }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("reports_reporter_target_idx").on(
      t.reporterId,
      t.targetType,
      t.targetId,
    ),
    index("reports_status_created_idx").on(t.status, t.createdAt.desc()),
    index("reports_target_idx").on(t.targetType, t.targetId),
  ],
);

export const feedback = pgTable(
  "feedback",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // 登录用户自动关联；匿名反馈为空
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    type: feedbackType("type").notNull(),
    content: text("content").notNull(),
    contactEmail: varchar("contact_email", { length: 254 }),
    status: feedbackStatus("status").notNull().default("pending"),
    handledAt: timestamp("handled_at", { withTimezone: true }),
    handledBy: uuid("handled_by").references(() => users.id, {
      onDelete: "set null",
    }),
    ...timestamps,
  },
  (t) => [
    index("feedback_status_created_idx").on(t.status, t.createdAt.desc()),
    index("feedback_user_created_idx").on(t.userId, t.createdAt.desc()),
  ],
);

export const userMessages = pgTable(
  "user_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // 发送者（管理员）；账号注销后保留消息并置空发送者
    senderId: uuid("sender_id").references(() => users.id, {
      onDelete: "set null",
    }),
    title: varchar("title", { length: 120 }).notNull(),
    content: text("content").notNull(),
    isBroadcast: boolean("is_broadcast").notNull().default(false),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("user_messages_user_created_idx").on(t.userId, t.createdAt.desc()),
    index("user_messages_user_unread_idx").on(t.userId, t.readAt),
  ],
);

export const follows = pgTable(
  "follows",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    targetType: followTargetType("target_type").notNull(),
    // 条目为 UUID，分类为 category key，年代为 "1980" 这样的数字字符串
    targetKey: varchar("target_key", { length: 64 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("follows_user_target_idx").on(
      t.userId,
      t.targetType,
      t.targetKey,
    ),
    index("follows_target_idx").on(t.targetType, t.targetKey),
  ],
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // 收件人
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: notificationType("type").notNull(),
    // 触发人；系统审核、举报处置与封禁解封为空
    actorId: uuid("actor_id").references(() => users.id, {
      onDelete: "set null",
    }),
    // 多态目标，不设外键，由业务层写入
    targetType: varchar("target_type", { length: 32 }).notNull(),
    targetId: uuid("target_id"),
    params: jsonb("params").$type<NotificationParams>().notNull().default({}),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("notifications_user_created_idx").on(
      t.userId,
      t.createdAt.desc(),
    ),
    index("notifications_user_unread_idx").on(t.userId, t.readAt),
    index("notifications_dedupe_idx").on(
      t.userId,
      t.type,
      t.targetType,
      t.targetId,
    ),
  ],
);

/**
 * 第一方匿名埋点原始事件。
 * 不存原始 IP、不存用户 ID；visitorId / sessionId 来自匿名 Cookie，
 * 缺失时使用加盐哈希的 IP 作为短期匿名标识。原始事件保留 90 天。
 */
export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    visitorId: varchar("visitor_id", { length: 64 }).notNull(),
    sessionId: varchar("session_id", { length: 64 }).notNull(),
    name: varchar("name", { length: 40 }).notNull(),
    path: varchar("path", { length: 300 }),
    locale: varchar("locale", { length: 10 }),
    // Cloudflare CF-IPCountry；只存国家/地区代码，不存 IP
    country: varchar("country", { length: 8 }),
    referrerDomain: varchar("referrer_domain", { length: 120 }),
    utmSource: varchar("utm_source", { length: 80 }),
    utmMedium: varchar("utm_medium", { length: 80 }),
    utmCampaign: varchar("utm_campaign", { length: 80 }),
    // 轻量关联，不设外键：原始事件会按保留期清理，条目仍长期存在
    itemId: uuid("item_id"),
    metadata: jsonb("metadata")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("analytics_events_created_idx").on(t.createdAt),
    index("analytics_events_name_created_idx").on(t.name, t.createdAt),
    index("analytics_events_visitor_created_idx").on(
      t.visitorId,
      t.createdAt,
    ),
    index("analytics_events_session_created_idx").on(
      t.sessionId,
      t.createdAt,
    ),
    index("analytics_events_item_idx").on(t.itemId),
  ],
);

/** 每日聚合；原始事件清理后仍长期保留，供历史趋势与总量核对。 */
export const analyticsDaily = pgTable(
  "analytics_daily",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    day: date("day").notNull(),
    metric: varchar("metric", { length: 40 }).notNull(),
    dimension: varchar("dimension", { length: 120 }).notNull().default(""),
    value: integer("value").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("analytics_daily_unique_idx").on(
      t.day,
      t.metric,
      t.dimension,
    ),
    index("analytics_daily_metric_day_idx").on(t.metric, t.day),
  ],
);

export type User = typeof users.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type Feedback = typeof feedback.$inferSelect;
export type UserMessage = typeof userMessages.$inferSelect;
export type Item = typeof items.$inferSelect;
export type Comment = typeof comments.$inferSelect;
export type CommentImage = typeof commentImages.$inferSelect;
export type SupplementImage = typeof supplementImages.$inferSelect;
export type Follow = typeof follows.$inferSelect;
