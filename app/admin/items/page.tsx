import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { items, users } from "@/db/schema";
import { setItemStatusAction } from "@/app/admin/actions";
import { CATEGORY_MAP } from "@/lib/categories";

export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  draft: "草稿",
  published: "已上架",
  offline: "已下线",
};

export default async function AdminItemsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; updated?: string }>;
}) {
  const params = await searchParams;
  const statusFilter =
    params.status === "published" || params.status === "offline"
      ? params.status
      : undefined;

  const rows = await db
    .select({
      id: items.id,
      title: items.title,
      category: items.category,
      yearStart: items.yearStart,
      yearEnd: items.yearEnd,
      status: items.status,
      viewCount: items.viewCount,
      commentCount: items.commentCount,
      mergedIntoId: items.mergedIntoId,
      creator: users.username,
    })
    .from(items)
    .leftJoin(users, eq(items.createdBy, users.id))
    .where(statusFilter ? eq(items.status, statusFilter) : undefined)
    .orderBy(desc(items.createdAt))
    .limit(200);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-ink">条目管理</h2>
          <p className="mt-1 text-sm text-ink-muted">
            编辑内容、上下架或合并重复条目。
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          {[
            ["全部", "/admin/items"],
            ["已上架", "/admin/items?status=published"],
            ["已下线", "/admin/items?status=offline"],
          ].map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className={`inline-flex min-h-10 items-center rounded-full border px-4 ${
                (statusFilter ?? "") === (href.split("=")[1] ?? "")
                  ? "border-brick bg-brick text-white"
                  : "border-line bg-card text-ink-muted hover:text-brick"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      {params.updated ? (
        <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
          条目状态已更新。
        </p>
      ) : null}

      <div className="space-y-3 sm:hidden">
        {rows.map((item) => (
          <article
            key={item.id}
            className="rounded-xl border border-line bg-card p-4"
          >
            <div className="flex items-baseline justify-between gap-2">
              <Link
                href={`/admin/items/${item.id}`}
                className="font-medium text-ink hover:text-brick"
              >
                {item.title}
              </Link>
              <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-xs text-ink-muted">
                {STATUS_LABELS[item.status] ?? item.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              {CATEGORY_MAP[item.category].label} · {item.yearStart}–
              {item.yearEnd} · {item.viewCount} 浏览 / {item.commentCount} 评论
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {item.creator ?? "未知"}
              {item.mergedIntoId ? " · 已合并" : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href={`/admin/items/${item.id}`}
                className="inline-flex min-h-9 items-center rounded-md border border-line px-3 text-xs text-ink-muted hover:text-brick"
              >
                编辑
              </Link>
              {!item.mergedIntoId ? (
                <form action={setItemStatusAction.bind(null, item.id)}>
                  <input
                    type="hidden"
                    name="status"
                    value={
                      item.status === "published" ? "offline" : "published"
                    }
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-9 items-center rounded-md border border-line px-3 text-xs text-ink-muted hover:text-brick"
                  >
                    {item.status === "published" ? "下线" : "上架"}
                  </button>
                </form>
              ) : null}
            </div>
          </article>
        ))}
        {rows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line bg-card/60 p-6 text-center text-sm text-ink-muted">
            当前筛选下没有条目。
          </p>
        ) : null}
      </div>

      <div className="hidden overflow-x-auto rounded-xl border border-line bg-card sm:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line bg-paper/70 text-xs text-ink-muted">
            <tr>
              <th className="px-4 py-3 font-medium">条目</th>
              <th className="px-4 py-3 font-medium">分类 / 年代</th>
              <th className="px-4 py-3 font-medium">状态</th>
              <th className="px-4 py-3 font-medium">浏览 / 评论</th>
              <th className="px-4 py-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((item) => (
              <tr key={item.id} className="align-top">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/items/${item.id}`}
                    className="font-medium text-ink hover:text-brick"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {item.creator ?? "未知"} · {item.id.slice(0, 8)}
                    {item.mergedIntoId ? " · 已合并" : ""}
                  </p>
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  {CATEGORY_MAP[item.category].label}
                  <p className="text-xs">
                    {item.yearStart}–{item.yearEnd}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full border border-line px-2 py-0.5 text-xs text-ink-muted">
                    {STATUS_LABELS[item.status] ?? item.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  {item.viewCount} / {item.commentCount}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/items/${item.id}`}
                      className="inline-flex min-h-9 items-center rounded-md border border-line px-3 text-xs text-ink-muted hover:border-brick/40 hover:text-brick"
                    >
                      编辑
                    </Link>
                    {!item.mergedIntoId ? (
                      <form action={setItemStatusAction.bind(null, item.id)}>
                        <input
                          type="hidden"
                          name="status"
                          value={
                            item.status === "published"
                              ? "offline"
                              : "published"
                          }
                        />
                        <button
                          type="submit"
                          className="inline-flex min-h-9 items-center rounded-md border border-line px-3 text-xs text-ink-muted hover:border-brick/40 hover:text-brick"
                        >
                          {item.status === "published" ? "下线" : "上架"}
                        </button>
                      </form>
                    ) : null}
                    <Link
                      href={`/item/${item.id}`}
                      className="inline-flex min-h-9 items-center px-1 text-xs text-ink-muted hover:text-brick"
                    >
                      查看
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-ink-muted">
            当前筛选下没有条目。
          </p>
        ) : null}
      </div>
    </div>
  );
}
