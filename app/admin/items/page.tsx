import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { items, users } from "@/db/schema";
import { setItemStatusAction } from "@/app/admin/actions";
import { CATEGORY_MAP } from "@/lib/categories";
import { getRatingSummaries } from "@/lib/ratings";
import { parseRegion, REGION_LIST, REGION_MAP } from "@/lib/regions";

export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  draft: "草稿",
  pending: "待审核",
  published: "已上架",
  offline: "已下线",
};

function statusTone(status: string) {
  if (status === "published") return "bg-moss text-paper";
  if (status === "offline") return "bg-brick text-paper";
  if (status === "pending") return "bg-mustard text-ink";
  return "bg-paper-deep text-ink-muted";
}

export default async function AdminItemsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; region?: string; updated?: string }>;
}) {
  const params = await searchParams;
  const statusFilter =
    params.status === "pending" ||
    params.status === "published" ||
    params.status === "offline"
      ? params.status
      : undefined;
  const regionFilter = parseRegion(params.region);

  const conditions = [
    statusFilter ? eq(items.status, statusFilter) : undefined,
    regionFilter ? eq(items.region, regionFilter) : undefined,
  ].filter((condition) => condition !== undefined);

  const rows = await db
    .select({
      id: items.id,
      title: items.title,
      category: items.category,
      region: items.region,
      yearStart: items.yearStart,
      yearEnd: items.yearEnd,
      status: items.status,
      coverIsAiGenerated: items.coverIsAiGenerated,
      viewCount: items.viewCount,
      commentCount: items.commentCount,
      mergedIntoId: items.mergedIntoId,
      creator: users.username,
    })
    .from(items)
    .leftJoin(users, eq(items.createdBy, users.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(items.createdAt))
    .limit(200);

  const ratingMap = await getRatingSummaries(rows.map((row) => row.id));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-brick">ITEMS / 条目</p>
          <h2 className="mt-2 font-serif text-3xl font-black text-ink">
            条目管理
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            编辑内容、上下架或合并重复条目。
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          {[
            ["全部", "/admin/items"],
            ["待审核", "/admin/items?status=pending"],
            ["已上架", "/admin/items?status=published"],
            ["已下线", "/admin/items?status=offline"],
          ].map(([label, href]) => {
            const active =
              (statusFilter ?? "") === (href.split("=")[1] ?? "");
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "true" : undefined}
                className={`chip ${active ? "chip-active" : ""}`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <span className="shrink-0 font-mono text-[10px] font-bold tracking-[0.14em] text-ink-muted">
          地区
        </span>
        <Link
          href={statusFilter ? `/admin/items?status=${statusFilter}` : "/admin/items"}
          aria-current={!regionFilter ? "true" : undefined}
          className={`chip shrink-0 ${!regionFilter ? "chip-active" : ""}`}
        >
          全部
        </Link>
        {REGION_LIST.map((region) => {
          const regionQuery = new URLSearchParams();
          if (statusFilter) regionQuery.set("status", statusFilter);
          regionQuery.set("region", region.key);
          return (
            <Link
              key={region.key}
              href={`/admin/items?${regionQuery.toString()}`}
              aria-current={regionFilter === region.key ? "true" : undefined}
              className={`chip shrink-0 ${
                regionFilter === region.key ? "chip-active" : ""
              }`}
            >
              {region.label}
            </Link>
          );
        })}
      </div>

      {params.updated ? (
        <p className="notice notice-success">条目状态已更新。</p>
      ) : null}

      <div className="space-y-3 sm:hidden">
        {rows.map((item) => (
          <article
            key={item.id}
            className="border-2 border-ink bg-card p-4 shadow-hard-sm"
          >
            <div className="flex items-baseline justify-between gap-2">
              <Link
                href={`/admin/items/${item.id}`}
                className="font-bold text-ink hover:text-brick"
              >
                {item.title}
              </Link>
              <span
                className={`shrink-0 border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${statusTone(
                  item.status,
                )}`}
              >
                {STATUS_LABELS[item.status] ?? item.status}
              </span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-ink-muted">
              {CATEGORY_MAP[item.category].label} ·{" "}
              {REGION_MAP[item.region].label} · {item.yearStart}–
              {item.yearEnd} · {item.viewCount} 浏览 / {item.commentCount} 评论
              {" · "}
              怀旧指数{" "}
              {ratingMap.get(item.id)?.count
                ? `${ratingMap.get(item.id)?.average.toFixed(1)}（${ratingMap.get(item.id)?.count} 人）`
                : "暂无评分"}
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
              {item.creator ?? "未知"}
              {item.mergedIntoId ? " · 已合并" : ""}
              {item.coverIsAiGenerated ? " · 封面 AI 生成" : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href={`/admin/items/${item.id}`}
                className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-xs font-bold text-ink-muted hover:bg-mustard hover:text-ink"
              >
                编辑
              </Link>
              {!item.mergedIntoId && item.status === "pending" ? (
                <>
                  <form action={setItemStatusAction.bind(null, item.id)}>
                    <input type="hidden" name="status" value="published" />
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center border-2 border-brick bg-brick px-3 text-xs font-bold text-paper hover:bg-brick-deep"
                    >
                      通过
                    </button>
                  </form>
                  <form action={setItemStatusAction.bind(null, item.id)}>
                    <input type="hidden" name="status" value="offline" />
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-xs font-bold text-ink-muted hover:bg-mustard hover:text-ink"
                    >
                      驳回
                    </button>
                  </form>
                </>
              ) : null}
              {!item.mergedIntoId && item.status !== "pending" ? (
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
                    className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-xs font-bold text-ink-muted hover:bg-mustard hover:text-ink"
                  >
                    {item.status === "published" ? "下线" : "上架"}
                  </button>
                </form>
              ) : null}
            </div>
          </article>
        ))}
        {rows.length === 0 ? (
          <p className="border-2 border-dashed border-ink bg-card/60 p-6 text-center text-sm text-ink-muted">
            当前筛选下没有条目。
          </p>
        ) : null}
      </div>

      <div className="hidden overflow-x-auto border-[2.5px] border-ink bg-card shadow-hard-sm sm:block">
        <table className="table-ink min-w-[760px]">
          <thead>
            <tr>
              <th>条目</th>
              <th>分类 / 地区 / 年代</th>
              <th>状态</th>
              <th>浏览 / 评论</th>
              <th>怀旧指数</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id}>
                <td>
                  <Link
                    href={`/admin/items/${item.id}`}
                    className="font-bold text-ink hover:text-brick"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                    {item.creator ?? "未知"} · {item.id.slice(0, 8)}
                    {item.mergedIntoId ? " · 已合并" : ""}
                  </p>
                  {item.coverIsAiGenerated ? (
                    <span className="mt-1 inline-flex border-2 border-ink bg-mustard px-1.5 py-0.5 text-[10px] font-black text-ink">
                      AI 生成示意图
                    </span>
                  ) : null}
                </td>
                <td className="text-ink-muted">
                  {CATEGORY_MAP[item.category].label} ·{" "}
                  {REGION_MAP[item.region].label}
                  <p className="font-mono text-[10px]">
                    {item.yearStart}–{item.yearEnd}
                  </p>
                </td>
                <td>
                  <span
                    className={`inline-flex border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${statusTone(
                      item.status,
                    )}`}
                  >
                    {STATUS_LABELS[item.status] ?? item.status}
                  </span>
                </td>
                <td className="font-mono text-ink-muted">
                  {item.viewCount} / {item.commentCount}
                </td>
                <td className="font-mono text-ink-muted">
                  {ratingMap.get(item.id)?.count
                    ? `${ratingMap.get(item.id)?.average.toFixed(1)} / ${ratingMap.get(item.id)?.count} 人`
                    : "—"}
                </td>
                <td>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/items/${item.id}`}
                      className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-xs font-bold text-ink-muted hover:bg-mustard hover:text-ink"
                    >
                      编辑
                    </Link>
                    {!item.mergedIntoId && item.status === "pending" ? (
                      <>
                        <form action={setItemStatusAction.bind(null, item.id)}>
                          <input type="hidden" name="status" value="published" />
                          <button
                            type="submit"
                            className="inline-flex min-h-11 items-center border-2 border-brick bg-brick px-3 text-xs font-bold text-paper hover:bg-brick-deep"
                          >
                            通过
                          </button>
                        </form>
                        <form action={setItemStatusAction.bind(null, item.id)}>
                          <input type="hidden" name="status" value="offline" />
                          <button
                            type="submit"
                            className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-xs font-bold text-ink-muted hover:bg-mustard hover:text-ink"
                          >
                            驳回
                          </button>
                        </form>
                      </>
                    ) : null}
                    {!item.mergedIntoId && item.status !== "pending" ? (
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
                          className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-xs font-bold text-ink-muted hover:bg-mustard hover:text-ink"
                        >
                          {item.status === "published" ? "下线" : "上架"}
                        </button>
                      </form>
                    ) : null}
                    <Link
                      href={`/item/${item.id}`}
                      className="inline-flex min-h-11 items-center px-1 text-xs font-bold text-ink-muted hover:text-brick"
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
