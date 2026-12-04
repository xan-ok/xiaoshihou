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

export default async function AdminOverviewPage() {
  const [
    itemTotal,
    publishedTotal,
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
    },
    {
      label: "条目总数",
      value: Number(itemTotal[0]?.total ?? 0),
      hint: `上架 ${publishedTotal[0]?.total ?? 0} / 下线 ${
        offlineTotal[0]?.total ?? 0
      }`,
    },
    {
      label: "评论",
      value: Number(visibleComments[0]?.total ?? 0),
      hint: `隐藏 ${hiddenComments[0]?.total ?? 0} / 删除 ${
        deletedComments[0]?.total ?? 0
      }`,
    },
    {
      label: "用户",
      value: Number(userTotal[0]?.total ?? 0),
      hint: `近 7 天新增投稿 ${newItems[0]?.total ?? 0}`,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-line bg-card p-4"
          >
            <p className="text-xs text-ink-muted">{card.label}</p>
            <p className="mt-2 font-serif text-3xl text-brick">{card.value}</p>
            <p className="mt-1 text-xs text-ink-muted">{card.hint}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-card">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="font-serif text-xl text-ink">最近条目</h2>
            <Link href="/admin/items" className="text-sm text-brick hover:underline">
              全部条目
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {recentItems.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/admin/items/${item.id}`}
                    className="block truncate text-sm font-medium text-ink hover:text-brick"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {CATEGORY_MAP[item.category].label} · {item.status} ·{" "}
                    {item.viewCount} 次浏览
                  </p>
                </div>
                <time className="shrink-0 text-xs text-ink-muted">
                  {formatDate(item.createdAt)}
                </time>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-line bg-card">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="font-serif text-xl text-ink">最近评论</h2>
            <Link
              href="/admin/comments"
              className="text-sm text-brick hover:underline"
            >
              全部评论
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {recentComments.map((comment) => (
              <li key={comment.id} className="px-4 py-3">
                <p className="line-clamp-2 text-sm text-ink">
                  {comment.content || "（仅图片）"}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {comment.username} · {comment.status} ·{" "}
                  <Link
                    href={`/item/${comment.itemId}#comments`}
                    className="hover:text-brick hover:underline"
                  >
                    {comment.itemTitle}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <p className="text-xs text-ink-muted">
        近 7 天新增评论：{newComments[0]?.total ?? 0} 条。统计为基础口径，不接入第三方分析。
      </p>
    </div>
  );
}
