import { and, count, desc, eq, gte, isNull, sql } from "drizzle-orm";
import { LocaleLink } from "@/components/locale-link";
import { db } from "@/db";
import { comments, items, notifications, users } from "@/db/schema";
import { categoryLabel } from "@/lib/categories";
import type { Locale, LocalizedCopy } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";
import { NOTIFICATION_COPY } from "@/lib/notifications";

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    eyebrow: "OVERVIEW / 概览",
    title: "今天的档案柜",
    intro: "基础统计口径，不接入第三方分析。",
    views: "总浏览量",
    viewsHint: "条目详情页累计",
    items: "条目总数",
    itemsHint: "上架 {published} / 待审 {pending} / 下线 {offline}",
    comments: "评论",
    commentsHint: "隐藏 {hidden} / 删除 {deleted}",
    users: "用户",
    usersHint: "近 7 天新增投稿 {newItems}",
    notifications: "通知",
    notificationsHint: "未读 {unread} / 近 7 天 {week}",
    recentItems: "最近条目",
    allItems: "全部条目 →",
    recentComments: "最近评论",
    allComments: "全部评论 →",
    recentNotifications: "最近通知",
    noNotifications: "暂无通知。",
    recipient: "收件人",
    noItems: "暂无条目。",
    noComments: "暂无评论。",
    imageOnly: "（仅图片）",
    viewsUnit: "次浏览",
    newComments: "近 7 天新增评论：{count} 条。",
  },
  "zh-tw": {
    eyebrow: "OVERVIEW / 總覽",
    title: "今天的檔案櫃",
    intro: "基礎統計口徑，不串接第三方分析。",
    views: "總瀏覽量",
    viewsHint: "條目詳情頁累計",
    items: "條目總數",
    itemsHint: "上架 {published} / 待審 {pending} / 下線 {offline}",
    comments: "評論",
    commentsHint: "隱藏 {hidden} / 刪除 {deleted}",
    users: "使用者",
    usersHint: "近 7 天新增投稿 {newItems}",
    notifications: "通知",
    notificationsHint: "未讀 {unread} / 近 7 天 {week}",
    recentItems: "最近條目",
    allItems: "全部條目 →",
    recentComments: "最近評論",
    allComments: "全部評論 →",
    recentNotifications: "最近通知",
    noNotifications: "暫無通知。",
    recipient: "收件人",
    noItems: "暫無條目。",
    noComments: "暫無評論。",
    imageOnly: "（僅圖片）",
    viewsUnit: "次瀏覽",
    newComments: "近 7 天新增評論：{count} 條。",
  },
  en: {
    eyebrow: "OVERVIEW",
    title: "Today's filing cabinet",
    intro: "Basic counts only, with no third-party analytics.",
    views: "Total views",
    viewsHint: "Across entry detail pages",
    items: "Entries",
    itemsHint: "Published {published} / Pending {pending} / Offline {offline}",
    comments: "Comments",
    commentsHint: "Hidden {hidden} / Deleted {deleted}",
    users: "Users",
    usersHint: "New submissions in 7 days: {newItems}",
    notifications: "Notifications",
    notificationsHint: "Unread {unread} / last 7 days {week}",
    recentItems: "Recent entries",
    allItems: "All entries →",
    recentComments: "Recent comments",
    allComments: "All comments →",
    recentNotifications: "Recent notifications",
    noNotifications: "No notifications yet.",
    recipient: "Recipient",
    noItems: "No entries yet.",
    noComments: "No comments yet.",
    imageOnly: "(Image only)",
    viewsUnit: "views",
    newComments: "New comments in the last 7 days: {count}.",
  },
} as const;

const STATUS_LABELS: Record<string, LocalizedCopy<string>> = {
  published: { "zh-cn": "已上架", "zh-tw": "已上架", en: "Published" },
  offline: { "zh-cn": "已下线", "zh-tw": "已下線", en: "Offline" },
  draft: { "zh-cn": "草稿", "zh-tw": "草稿", en: "Draft" },
  visible: { "zh-cn": "可见", "zh-tw": "可見", en: "Visible" },
  hidden: { "zh-cn": "已隐藏", "zh-tw": "已隱藏", en: "Hidden" },
  deleted: { "zh-cn": "已删除", "zh-tw": "已刪除", en: "Deleted" },
};

const INTL_LOCALE: Record<Locale, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  en: "en-US",
};

function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function statusLabel(status: string, locale: Locale) {
  return STATUS_LABELS[status]?.[locale] ?? status;
}

export default async function AdminOverviewPage() {
  const locale = await getLocale();
  const copy = COPY[locale];

  const [
    itemTotal,
    publishedTotal,
    pendingTotal,
    offlineTotal,
    userTotal,
    visibleComments,
    hiddenComments,
    deletedComments,
    viewRow,
    newItems,
    newComments,
    recentItems,
    recentComments,
    notificationTotal,
    notificationUnread,
    notificationWeek,
    recentNotifications,
  ] = await Promise.all([
    db.select({ total: count() }).from(items),
    db
      .select({ total: count() })
      .from(items)
      .where(eq(items.status, "published")),
    db
      .select({ total: count() })
      .from(items)
      .where(eq(items.status, "pending")),
    db
      .select({ total: count() })
      .from(items)
      .where(eq(items.status, "offline")),
    db.select({ total: count() }).from(users),
    db
      .select({ total: count() })
      .from(comments)
      .where(eq(comments.status, "visible")),
    db
      .select({ total: count() })
      .from(comments)
      .where(eq(comments.status, "hidden")),
    db
      .select({ total: count() })
      .from(comments)
      .where(eq(comments.status, "deleted")),
    db
      .select({
        total: sql<number>`coalesce(sum(${items.viewCount}), 0)`,
      })
      .from(items),
    db
      .select({ total: count() })
      .from(items)
      .where(gte(items.createdAt, sql`now() - interval '7 days'`)),
    db
      .select({ total: count() })
      .from(comments)
      .where(
        and(
          eq(comments.status, "visible"),
          gte(comments.createdAt, sql`now() - interval '7 days'`),
        ),
      ),
    db
      .select({
        id: items.id,
        title: items.title,
        titleEn: items.titleEn,
        titleZhTw: items.titleZhTw,
        category: items.category,
        status: items.status,
        viewCount: items.viewCount,
        createdAt: items.createdAt,
      })
      .from(items)
      .orderBy(desc(items.createdAt))
      .limit(6),
    db
      .select({
        id: comments.id,
        content: comments.content,
        status: comments.status,
        createdAt: comments.createdAt,
        username: users.username,
        itemId: items.id,
        itemTitle: items.title,
        itemTitleEn: items.titleEn,
        itemTitleZhTw: items.titleZhTw,
      })
      .from(comments)
      .innerJoin(users, eq(comments.userId, users.id))
      .innerJoin(items, eq(comments.itemId, items.id))
      .orderBy(desc(comments.createdAt))
      .limit(6),
    db.select({ total: count() }).from(notifications),
    db
      .select({ total: count() })
      .from(notifications)
      .where(isNull(notifications.readAt)),
    db
      .select({ total: count() })
      .from(notifications)
      .where(gte(notifications.createdAt, sql`now() - interval '7 days'`)),
    db
      .select({
        id: notifications.id,
        type: notifications.type,
        createdAt: notifications.createdAt,
        username: users.username,
        deletedAt: users.deletedAt,
      })
      .from(notifications)
      .innerJoin(users, eq(notifications.userId, users.id))
      .orderBy(desc(notifications.createdAt))
      .limit(8),
  ]);

  const localizedRecentItems = recentItems.map(
    ({ titleEn, titleZhTw, ...item }) => ({
      ...item,
      title:
        locale === "zh-tw"
          ? (titleZhTw ?? item.title)
          : locale === "en"
            ? (titleEn ?? item.title)
            : item.title,
    }),
  );

  const localizedRecentComments = recentComments.map(
    ({ itemTitleEn, itemTitleZhTw, ...comment }) => ({
      ...comment,
      itemTitle:
        locale === "zh-tw"
          ? (itemTitleZhTw ?? comment.itemTitle)
          : locale === "en"
            ? (itemTitleEn ?? comment.itemTitle)
            : comment.itemTitle,
    }),
  );

  const cards = [
    {
      label: copy.views,
      value: Number(viewRow[0]?.total ?? 0),
      hint: copy.viewsHint,
      tone: "bg-brick text-paper",
    },
    {
      label: copy.items,
      value: Number(itemTotal[0]?.total ?? 0),
      hint: format(copy.itemsHint, {
        published: Number(publishedTotal[0]?.total ?? 0),
        pending: Number(pendingTotal[0]?.total ?? 0),
        offline: Number(offlineTotal[0]?.total ?? 0),
      }),
      tone: "bg-navy text-paper",
    },
    {
      label: copy.comments,
      value: Number(visibleComments[0]?.total ?? 0),
      hint: format(copy.commentsHint, {
        hidden: Number(hiddenComments[0]?.total ?? 0),
        deleted: Number(deletedComments[0]?.total ?? 0),
      }),
      tone: "bg-mustard text-ink",
    },
    {
      label: copy.users,
      value: Number(userTotal[0]?.total ?? 0),
      hint: format(copy.usersHint, {
        newItems: Number(newItems[0]?.total ?? 0),
      }),
      tone: "bg-moss text-paper",
    },
    {
      label: copy.notifications,
      value: Number(notificationTotal[0]?.total ?? 0),
      hint: format(copy.notificationsHint, {
        unread: Number(notificationUnread[0]?.total ?? 0),
        week: Number(notificationWeek[0]?.total ?? 0),
      }),
      tone: "bg-ink text-paper",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-brick">{copy.eyebrow}</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{copy.intro}</p>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map((card) => (
          <div
            key={card.label}
            className="relative border-[2.5px] border-ink bg-card shadow-hard-sm"
          >
            <div className={`h-2.5 border-b-2 border-ink ${card.tone}`} />
            <div className="p-4">
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-ink-muted">
                {card.label}
              </p>
              <p className="mt-2 font-serif text-4xl font-black leading-none text-ink">
                {card.value}
              </p>
              <p className="mt-2 text-[10px] leading-4 text-ink-muted">
                {card.hint}
              </p>
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="border-[2.5px] border-ink bg-card shadow-hard-sm">
          <div className="flex items-center justify-between border-b-2 border-ink bg-paper-deep/50 px-4 py-3">
            <h2 className="font-serif text-xl font-black text-ink">
              {copy.recentItems}
            </h2>
            <LocaleLink
              href="/admin/items"
              className="inline-flex min-h-11 items-center text-sm font-bold text-brick hover:underline"
            >
              {copy.allItems}
            </LocaleLink>
          </div>
          <ul className="divide-y divide-ink/20">
            {localizedRecentItems.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <LocaleLink
                    href={`/admin/items/${item.id}`}
                    className="block truncate text-sm font-bold text-ink hover:text-brick"
                  >
                    {item.title}
                  </LocaleLink>
                  <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                    {categoryLabel(item.category, locale)} ·{" "}
                    {statusLabel(item.status, locale)} · {item.viewCount}{" "}
                    {copy.viewsUnit}
                  </p>
                </div>
                <time className="shrink-0 font-mono text-[10px] text-ink-muted">
                  {formatDate(item.createdAt, locale)}
                </time>
              </li>
            ))}
            {localizedRecentItems.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-ink-muted">
                {copy.noItems}
              </li>
            ) : null}
          </ul>
        </div>

        <div className="border-[2.5px] border-ink bg-card shadow-hard-sm">
          <div className="flex items-center justify-between border-b-2 border-ink bg-paper-deep/50 px-4 py-3">
            <h2 className="font-serif text-xl font-black text-ink">
              {copy.recentComments}
            </h2>
            <LocaleLink
              href="/admin/comments"
              className="inline-flex min-h-11 items-center text-sm font-bold text-brick hover:underline"
            >
              {copy.allComments}
            </LocaleLink>
          </div>
          <ul className="divide-y divide-ink/20">
            {localizedRecentComments.map((comment) => (
              <li key={comment.id} className="px-4 py-3">
                <p className="line-clamp-2 text-sm text-ink">
                  {comment.content || copy.imageOnly}
                </p>
                <p className="mt-1 font-mono text-[10px] text-ink-muted">
                  {comment.username} · {statusLabel(comment.status, locale)} ·{" "}
                  <LocaleLink
                    href={`/item/${comment.itemId}#comments`}
                    className="font-bold text-brick hover:underline"
                  >
                    {comment.itemTitle}
                  </LocaleLink>
                </p>
              </li>
            ))}
            {localizedRecentComments.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-ink-muted">
                {copy.noComments}
              </li>
            ) : null}
          </ul>
        </div>
      </section>

      <section className="border-[2.5px] border-ink bg-card shadow-hard-sm">
        <div className="border-b-2 border-ink bg-paper-deep/50 px-4 py-3">
          <h2 className="font-serif text-xl font-black text-ink">
            {copy.recentNotifications}
          </h2>
        </div>
        <ul className="divide-y divide-ink/20">
          {recentNotifications.map((notification) => (
            <li
              key={notification.id}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="border-2 border-ink bg-mustard px-2 py-0.5 text-[10px] font-bold text-ink">
                  {NOTIFICATION_COPY[locale].labels[notification.type]}
                </span>
                <span className="text-sm text-ink">
                  {copy.recipient}: {notification.username}
                </span>
              </div>
              <time className="font-mono text-[10px] text-ink-muted">
                {formatDate(notification.createdAt, locale)}
              </time>
            </li>
          ))}
          {recentNotifications.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-ink-muted">
              {copy.noNotifications}
            </li>
          ) : null}
        </ul>
      </section>

      <p className="border-2 border-dashed border-ink/40 bg-card/60 p-3 font-mono text-[10px] text-ink-muted">
        {format(copy.newComments, {
          count: Number(newComments[0]?.total ?? 0),
        })}
      </p>
    </div>
  );
}
