import { and, desc, eq } from "drizzle-orm";
import { setItemStatusAction } from "@/lib/admin-actions";
import { LocaleLink } from "@/components/locale-link";
import { db } from "@/db";
import { items, users } from "@/db/schema";
import { categoryLabel } from "@/lib/categories";
import type { Locale, LocalizedCopy } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";
import { getRatingSummaries } from "@/lib/ratings";
import { parseRegion, regionLabel, REGION_LIST } from "@/lib/regions";

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    eyebrow: "ITEMS / 条目",
    title: "条目管理",
    intro: "编辑内容、上下架或合并重复条目。",
    all: "全部",
    pending: "待审核",
    published: "已上架",
    offline: "已下线",
    region: "地区",
    updated: "条目状态已更新。",
    item: "条目",
    meta: "分类 / 地区 / 年代",
    status: "状态",
    stats: "浏览 / 评论",
    rating: "怀旧指数",
    actions: "操作",
    edit: "编辑",
    approve: "通过",
    reject: "驳回",
    takeOffline: "下线",
    bringOnline: "上架",
    view: "查看",
    unknown: "未知",
    merged: "已合并",
    aiBadge: "AI 生成示意图",
    views: "浏览",
    comments: "评论",
    ratingPeople: "{count} 人",
    noRating: "暂无评分",
    empty: "当前筛选下没有条目。",
  },
  "zh-tw": {
    eyebrow: "ITEMS / 條目",
    title: "條目管理",
    intro: "編輯內容、上下架或合併重複條目。",
    all: "全部",
    pending: "待審核",
    published: "已上架",
    offline: "已下線",
    region: "地區",
    updated: "條目狀態已更新。",
    item: "條目",
    meta: "分類 / 地區 / 年代",
    status: "狀態",
    stats: "瀏覽 / 評論",
    rating: "懷舊指數",
    actions: "操作",
    edit: "編輯",
    approve: "通過",
    reject: "駁回",
    takeOffline: "下線",
    bringOnline: "上架",
    view: "查看",
    unknown: "未知",
    merged: "已合併",
    aiBadge: "AI 生成示意圖",
    views: "瀏覽",
    comments: "評論",
    ratingPeople: "{count} 人",
    noRating: "暫無評分",
    empty: "目前篩選下沒有條目。",
  },
  en: {
    eyebrow: "ITEMS",
    title: "Entry management",
    intro: "Edit content, publish or unpublish, and merge duplicates.",
    all: "All",
    pending: "Pending",
    published: "Published",
    offline: "Offline",
    region: "Region",
    updated: "Entry status updated.",
    item: "Entry",
    meta: "Category / Region / Years",
    status: "Status",
    stats: "Views / Comments",
    rating: "Nostalgia score",
    actions: "Actions",
    edit: "Edit",
    approve: "Approve",
    reject: "Reject",
    takeOffline: "Unpublish",
    bringOnline: "Publish",
    view: "View",
    unknown: "Unknown",
    merged: "Merged",
    aiBadge: "AI illustration",
    views: "views",
    comments: "comments",
    ratingPeople: "{count} ratings",
    noRating: "No ratings yet",
    empty: "No entries match this filter.",
  },
} as const;

const STATUS_LABELS: Record<string, LocalizedCopy<string>> = {
  draft: { "zh-cn": "草稿", "zh-tw": "草稿", en: "Draft" },
  pending: { "zh-cn": "待审核", "zh-tw": "待審核", en: "Pending" },
  published: { "zh-cn": "已上架", "zh-tw": "已上架", en: "Published" },
  offline: { "zh-cn": "已下线", "zh-tw": "已下線", en: "Offline" },
};

function statusTone(status: string) {
  if (status === "published") return "bg-moss text-paper";
  if (status === "offline") return "bg-brick text-paper";
  if (status === "pending") return "bg-mustard text-ink";
  return "bg-paper-deep text-ink-muted";
}

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function statusLabel(status: string, locale: Locale) {
  return STATUS_LABELS[status]?.[locale] ?? status;
}

export default async function AdminItemsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; region?: string; updated?: string }>;
}) {
  const [params, locale] = await Promise.all([searchParams, getLocale()]);
  const copy = COPY[locale];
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
      titleEn: items.titleEn,
      titleZhTw: items.titleZhTw,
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

  const localizedRows = rows.map(({ titleEn, titleZhTw, ...row }) => ({
    ...row,
    title:
      locale === "zh-tw"
        ? (titleZhTw ?? row.title)
        : locale === "en"
          ? (titleEn ?? row.title)
          : row.title,
  }));

  const ratingMap = await getRatingSummaries(localizedRows.map((row) => row.id));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-brick">{copy.eyebrow}</p>
          <h2 className="mt-2 font-serif text-3xl font-black text-ink">
            {copy.title}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{copy.intro}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          {[
            [copy.all, "/admin/items"],
            [copy.pending, "/admin/items?status=pending"],
            [copy.published, "/admin/items?status=published"],
            [copy.offline, "/admin/items?status=offline"],
          ].map(([label, href]) => {
            const active =
              (statusFilter ?? "") === (href.split("=")[1] ?? "");
            return (
              <LocaleLink
                key={href}
                href={href}
                aria-current={active ? "true" : undefined}
                className={`chip ${active ? "chip-active" : ""}`}
              >
                {label}
              </LocaleLink>
            );
          })}
        </div>
      </div>

      <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <span className="shrink-0 font-mono text-[10px] font-bold tracking-[0.14em] text-ink-muted">
          {copy.region}
        </span>
        <LocaleLink
          href={statusFilter ? `/admin/items?status=${statusFilter}` : "/admin/items"}
          aria-current={!regionFilter ? "true" : undefined}
          className={`chip shrink-0 ${!regionFilter ? "chip-active" : ""}`}
        >
          {copy.all}
        </LocaleLink>
        {REGION_LIST.map((region) => {
          const regionQuery = new URLSearchParams();
          if (statusFilter) regionQuery.set("status", statusFilter);
          regionQuery.set("region", region.key);
          return (
            <LocaleLink
              key={region.key}
              href={`/admin/items?${regionQuery.toString()}`}
              aria-current={regionFilter === region.key ? "true" : undefined}
              className={`chip shrink-0 ${
                regionFilter === region.key ? "chip-active" : ""
              }`}
            >
              {regionLabel(region.key, locale)}
            </LocaleLink>
          );
        })}
      </div>

      {params.updated ? (
        <p className="notice notice-success">{copy.updated}</p>
      ) : null}

      <div className="space-y-3 sm:hidden">
        {localizedRows.map((item) => (
          <article
            key={item.id}
            className="border-2 border-ink bg-card p-4 shadow-hard-sm"
          >
            <div className="flex items-baseline justify-between gap-2">
              <LocaleLink
                href={`/admin/items/${item.id}`}
                className="font-bold text-ink hover:text-brick"
              >
                {item.title}
              </LocaleLink>
              <span
                className={`shrink-0 border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${statusTone(
                  item.status,
                )}`}
              >
                {statusLabel(item.status, locale)}
              </span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-ink-muted">
              {categoryLabel(item.category, locale)} ·{" "}
              {regionLabel(item.region, locale)} · {item.yearStart}–
              {item.yearEnd} · {item.viewCount} {copy.views} /{" "}
              {item.commentCount} {copy.comments}
              {" · "}
              {copy.rating}{" "}
              {ratingMap.get(item.id)?.count
                ? `${ratingMap.get(item.id)?.average.toFixed(1)}（${format(
                    copy.ratingPeople,
                    { count: ratingMap.get(item.id)?.count ?? 0 },
                  )}）`
                : copy.noRating}
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
              {item.creator ?? copy.unknown}
              {item.mergedIntoId ? ` · ${copy.merged}` : ""}
              {item.coverIsAiGenerated ? ` · ${copy.aiBadge}` : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <LocaleLink
                href={`/admin/items/${item.id}`}
                className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-xs font-bold text-ink-muted hover:bg-mustard hover:text-ink"
              >
                {copy.edit}
              </LocaleLink>
              {!item.mergedIntoId && item.status === "pending" ? (
                <>
                  <form action={setItemStatusAction.bind(null, item.id)}>
                    <input type="hidden" name="status" value="published" />
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center border-2 border-brick bg-brick px-3 text-xs font-bold text-paper hover:bg-brick-deep"
                    >
                      {copy.approve}
                    </button>
                  </form>
                  <form action={setItemStatusAction.bind(null, item.id)}>
                    <input type="hidden" name="status" value="offline" />
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-xs font-bold text-ink-muted hover:bg-mustard hover:text-ink"
                    >
                      {copy.reject}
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
                    {item.status === "published"
                      ? copy.takeOffline
                      : copy.bringOnline}
                  </button>
                </form>
              ) : null}
            </div>
          </article>
        ))}
        {localizedRows.length === 0 ? (
          <p className="border-2 border-dashed border-ink bg-card/60 p-6 text-center text-sm text-ink-muted">
            {copy.empty}
          </p>
        ) : null}
      </div>

      <div className="hidden overflow-x-auto border-[2.5px] border-ink bg-card shadow-hard-sm sm:block">
        <table className="table-ink min-w-[760px]">
          <thead>
            <tr>
              <th>{copy.item}</th>
              <th>{copy.meta}</th>
              <th>{copy.status}</th>
              <th>{copy.stats}</th>
              <th>{copy.rating}</th>
              <th>{copy.actions}</th>
            </tr>
          </thead>
          <tbody>
            {localizedRows.map((item) => (
              <tr key={item.id}>
                <td>
                  <LocaleLink
                    href={`/admin/items/${item.id}`}
                    className="font-bold text-ink hover:text-brick"
                  >
                    {item.title}
                  </LocaleLink>
                  <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                    {item.creator ?? copy.unknown} · {item.id.slice(0, 8)}
                    {item.mergedIntoId ? ` · ${copy.merged}` : ""}
                  </p>
                  {item.coverIsAiGenerated ? (
                    <span className="mt-1 inline-flex border-2 border-ink bg-mustard px-1.5 py-0.5 text-[10px] font-black text-ink">
                      {copy.aiBadge}
                    </span>
                  ) : null}
                </td>
                <td className="text-ink-muted">
                  {categoryLabel(item.category, locale)} ·{" "}
                  {regionLabel(item.region, locale)}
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
                    {statusLabel(item.status, locale)}
                  </span>
                </td>
                <td className="font-mono text-ink-muted">
                  {item.viewCount} / {item.commentCount}
                </td>
                <td className="font-mono text-ink-muted">
                  {ratingMap.get(item.id)?.count
                    ? `${ratingMap.get(item.id)?.average.toFixed(1)} / ${format(
                        copy.ratingPeople,
                        { count: ratingMap.get(item.id)?.count ?? 0 },
                      )}`
                    : "—"}
                </td>
                <td>
                  <div className="flex flex-wrap items-center gap-2">
                    <LocaleLink
                      href={`/admin/items/${item.id}`}
                      className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-xs font-bold text-ink-muted hover:bg-mustard hover:text-ink"
                    >
                      {copy.edit}
                    </LocaleLink>
                    {!item.mergedIntoId && item.status === "pending" ? (
                      <>
                        <form action={setItemStatusAction.bind(null, item.id)}>
                          <input type="hidden" name="status" value="published" />
                          <button
                            type="submit"
                            className="inline-flex min-h-11 items-center border-2 border-brick bg-brick px-3 text-xs font-bold text-paper hover:bg-brick-deep"
                          >
                            {copy.approve}
                          </button>
                        </form>
                        <form action={setItemStatusAction.bind(null, item.id)}>
                          <input type="hidden" name="status" value="offline" />
                          <button
                            type="submit"
                            className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-xs font-bold text-ink-muted hover:bg-mustard hover:text-ink"
                          >
                            {copy.reject}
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
                          {item.status === "published"
                            ? copy.takeOffline
                            : copy.bringOnline}
                        </button>
                      </form>
                    ) : null}
                    <LocaleLink
                      href={`/item/${item.id}`}
                      className="inline-flex min-h-11 items-center px-1 text-xs font-bold text-ink-muted hover:text-brick"
                    >
                      {copy.view}
                    </LocaleLink>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {localizedRows.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-ink-muted">
            {copy.empty}
          </p>
        ) : null}
      </div>
    </div>
  );
}
