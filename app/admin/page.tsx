import Link from "next/link";
import { and, count, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { comments, items, users } from "@/db/schema";
import { CATEGORY_MAP } from "@/lib/categories";

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

const statusLabels: Record<string, string> = {
  published: "已上架",
  offline: "已下线",
  draft: "草稿",
  visible: "可见",
  hidden: "已隐藏",
  deleted: "已删除",
};

export default async function AdminOverviewPage() {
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
      })
      .from(comments)
      .innerJoin(users, eq(comments.userId, users.id))
      .innerJoin(items, eq(comments.itemId, items.id))
      .orderBy(desc(comments.createdAt))
      .limit(6),
  ]);

  const cards = [
    {
      label: "总浏览量",
      value: Number(viewRow[0]?.total ?? 0),
      hint: "条目详情页累计",
      tone: "bg-brick text-paper",
    },
    {
      label: "条目总数",
      value: Number(itemTotal[0]?.total ?? 0),
      hint: `上架 ${publishedTotal[0]?.total ?? 0} / 待审 ${
        pendingTotal[0]?.total ?? 0
      } / 下线 ${offlineTotal[0]?.total ?? 0}`,
      tone: "bg-navy text-paper",
    },
    {
      label: "评论",
      value: Number(visibleComments[0]?.total ?? 0),
      hint: `隐藏 ${hiddenComments[0]?.total ?? 0} / 删除 ${
        deletedComments[0]?.total ?? 0
      }`,
      tone: "bg-mustard text-ink",
    },
    {
      label: "用户",
      value: Number(userTotal[0]?.total ?? 0),
      hint: `近 7 天新增投稿 ${newItems[0]?.total ?? 0}`,
      tone: "bg-moss text-paper",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-brick">OVERVIEW / 概览</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">
          今天的档案柜
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          基础统计口径，不接入第三方分析。
        </p>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
            <h2 className="font-serif text-xl font-black text-ink">最近条目</h2>
            <Link
              href="/admin/items"
              className="inline-flex min-h-11 items-center text-sm font-bold text-brick hover:underline"
            >
              全部条目 →
            </Link>
          </div>
          <ul className="divide-y divide-ink/20">
            {recentItems.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/admin/items/${item.id}`}
                    className="block truncate text-sm font-bold text-ink hover:text-brick"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                    {CATEGORY_MAP[item.category].label} ·{" "}
                    {statusLabels[item.status] ?? item.status} ·{" "}
                    {item.viewCount} 次浏览
                  </p>
                </div>
                <time className="shrink-0 font-mono text-[10px] text-ink-muted">
                  {formatDate(item.createdAt)}
                </time>
              </li>
            ))}
            {recentItems.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-ink-muted">
                暂无条目。
              </li>
            ) : null}
          </ul>
        </div>

        <div className="border-[2.5px] border-ink bg-card shadow-hard-sm">
          <div className="flex items-center justify-between border-b-2 border-ink bg-paper-deep/50 px-4 py-3">
            <h2 className="font-serif text-xl font-black text-ink">最近评论</h2>
            <Link
              href="/admin/comments"
              className="inline-flex min-h-11 items-center text-sm font-bold text-brick hover:underline"
            >
              全部评论 →
            </Link>
          </div>
          <ul className="divide-y divide-ink/20">
            {recentComments.map((comment) => (
              <li key={comment.id} className="px-4 py-3">
                <p className="line-clamp-2 text-sm text-ink">
                  {comment.content || "（仅图片）"}
                </p>
                <p className="mt-1 font-mono text-[10px] text-ink-muted">
                  {comment.username} ·{" "}
                  {statusLabels[comment.status] ?? comment.status} ·{" "}
                  <Link
                    href={`/item/${comment.itemId}#comments`}
                    className="font-bold text-brick hover:underline"
                  >
                    {comment.itemTitle}
                  </Link>
                </p>
              </li>
            ))}
            {recentComments.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-ink-muted">
                暂无评论。
              </li>
            ) : null}
          </ul>
        </div>
      </section>

      <p className="border-2 border-dashed border-ink/40 bg-card/60 p-3 font-mono text-[10px] text-ink-muted">
        近 7 天新增评论：{newComments[0]?.total ?? 0} 条。
      </p>
    </div>
  );
}
