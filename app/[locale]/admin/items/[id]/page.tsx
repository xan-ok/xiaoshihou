import Link from "next/link";
import { and, asc, eq, isNull, ne } from "drizzle-orm";
import { notFound } from "next/navigation";
import {
  mergeItemAction,
  setItemStatusAction,
  updateItemAction,
} from "@/lib/admin-actions";
import { LocaleLink } from "@/components/locale-link";
import { db } from "@/db";
import { itemAliases, items } from "@/db/schema";
import {
  CATEGORY_LIST,
  categoryLabel,
  isCategoryKey,
} from "@/lib/categories";
import { getLocale } from "@/lib/i18n/server";
import { getItemRatingSummary } from "@/lib/ratings";
import { REGION_LIST, regionLabel } from "@/lib/regions";
import { publicImageUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    back: "← 返回条目列表",
    aiBadge: "封面：AI 生成示意图",
    published: "已上架",
    notPublished: "未上架",
    views: "次浏览",
    comments: "条评论",
    rating: "怀旧指数",
    ratingValue: "{avg}（{count} 人）",
    noRating: "暂无评分",
    viewFront: "查看前台",
    approve: "通过",
    reject: "驳回",
    takeOffline: "下线",
    bringOnline: "上架",
    saved: "条目已保存。",
    mergedDone: "合并完成。旧条目链接会永久跳转到当前条目。",
    mergedPrefix: "该条目已合并到",
    mergedSuffix: "，旧链接会永久跳转。",
    editStamp: "EDIT ITEM",
    editTitle: "编辑条目",
    fieldTitle: "标题",
    fieldCategory: "分类",
    fieldRegion: "地区",
    yearStart: "开始年份",
    yearEnd: "结束年份",
    fieldStatus: "状态",
    statusPending: "待审核",
    statusPublished: "已上架",
    statusOffline: "已下线",
    coverReplace: "封面替换（可选，jpg/png/webp，≤5MB）",
    currentCover: "当前封面：",
    view: "查看",
    aiTitle: "封面为 AI 生成示意图",
    aiDesc:
      "勾选后详情页封面与后台列表显示「AI 生成示意图」标识。用户上传的封面保持不勾选。",
    summary: "摘要（≤280 字）",
    aliases: "别名（每行一个，最多 10 个）",
    content: "主介绍",
    save: "保存条目",
    dangerStamp: "DANGER ZONE",
    mergeTitle: "合并重复条目",
    mergeDesc:
      "合并后，当前条目会下线，旧链接永久跳转到目标条目；名称与别名会保留到目标条目，评论与补充一并迁移。此操作不可在界面撤销。",
    target: "目标条目",
    chooseTarget: "选择要合并到的条目",
    targetOption: "{title}（{start}–{end}）",
    confirmMerge: "确认合并",
  },
  "zh-tw": {
    back: "← 返回條目列表",
    aiBadge: "封面：AI 生成示意圖",
    published: "已上架",
    notPublished: "未上架",
    views: "次瀏覽",
    comments: "條評論",
    rating: "懷舊指數",
    ratingValue: "{avg}（{count} 人）",
    noRating: "暫無評分",
    viewFront: "查看前台",
    approve: "通過",
    reject: "駁回",
    takeOffline: "下線",
    bringOnline: "上架",
    saved: "條目已儲存。",
    mergedDone: "合併完成。舊條目連結會永久跳轉到目前條目。",
    mergedPrefix: "該條目已合併到",
    mergedSuffix: "，舊連結會永久跳轉。",
    editStamp: "EDIT ITEM",
    editTitle: "編輯條目",
    fieldTitle: "標題",
    fieldCategory: "分類",
    fieldRegion: "地區",
    yearStart: "開始年份",
    yearEnd: "結束年份",
    fieldStatus: "狀態",
    statusPending: "待審核",
    statusPublished: "已上架",
    statusOffline: "已下線",
    coverReplace: "封面替換（可選，jpg/png/webp，≤5MB）",
    currentCover: "目前封面：",
    view: "查看",
    aiTitle: "封面為 AI 生成示意圖",
    aiDesc:
      "勾選後詳情頁封面與後台列表顯示「AI 生成示意圖」標識。使用者上傳的封面請保持不勾選。",
    summary: "摘要（≤280 字）",
    aliases: "別名（每行一個，最多 10 個）",
    content: "主介紹",
    save: "儲存條目",
    dangerStamp: "DANGER ZONE",
    mergeTitle: "合併重複條目",
    mergeDesc:
      "合併後，目前條目會下線，舊連結永久跳轉到目標條目；名稱與別名會保留到目標條目，評論與補充一併遷移。此操作無法在介面復原。",
    target: "目標條目",
    chooseTarget: "選擇要合併到的條目",
    targetOption: "{title}（{start}–{end}）",
    confirmMerge: "確認合併",
  },
  en: {
    back: "← Back to entries",
    aiBadge: "Cover: AI illustration",
    published: "Published",
    notPublished: "Not published",
    views: "views",
    comments: "comments",
    rating: "Nostalgia score",
    ratingValue: "{avg} ({count} ratings)",
    noRating: "No ratings yet",
    viewFront: "View public page",
    approve: "Approve",
    reject: "Reject",
    takeOffline: "Unpublish",
    bringOnline: "Publish",
    saved: "Entry saved.",
    mergedDone: "Merge complete. The old entry link now redirects here permanently.",
    mergedPrefix: "This entry has been merged into",
    mergedSuffix: ", and the old link now redirects permanently.",
    editStamp: "EDIT ITEM",
    editTitle: "Edit entry",
    fieldTitle: "Title",
    fieldCategory: "Category",
    fieldRegion: "Region",
    yearStart: "Start year",
    yearEnd: "End year",
    fieldStatus: "Status",
    statusPending: "Pending",
    statusPublished: "Published",
    statusOffline: "Offline",
    coverReplace: "Replace cover (optional, jpg/png/webp, ≤5MB)",
    currentCover: "Current cover:",
    view: "View",
    aiTitle: "Cover is an AI illustration",
    aiDesc:
      "When checked, the detail page and admin list show an “AI illustration” badge. Leave it unchecked for covers uploaded by users.",
    summary: "Summary (≤280 characters)",
    aliases: "Aliases (one per line, up to 10)",
    content: "Main content",
    save: "Save entry",
    dangerStamp: "DANGER ZONE",
    mergeTitle: "Merge duplicate entries",
    mergeDesc:
      "After merging, this entry goes offline and the old link redirects to the target entry permanently. Names and aliases are kept on the target, and comments and supplements are migrated. This cannot be undone in the interface.",
    target: "Target entry",
    chooseTarget: "Choose an entry to merge into",
    targetOption: "{title} ({start}–{end})",
    confirmMerge: "Confirm merge",
  },
} as const;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

export default async function AdminItemEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    error?: string;
    saved?: string;
    merged?: string;
  }>;
}) {
  const [{ id }, search, locale] = await Promise.all([
    params,
    searchParams,
    getLocale(),
  ]);
  const copy = COPY[locale];
  if (!UUID_PATTERN.test(id)) notFound();

  const [item] = await db.select().from(items).where(eq(items.id, id)).limit(1);
  if (!item) notFound();

  const [aliases, targets] = await Promise.all([
    db
      .select({ alias: itemAliases.alias })
      .from(itemAliases)
      .where(eq(itemAliases.itemId, id))
      .orderBy(asc(itemAliases.alias)),
    db
      .select({
        id: items.id,
        title: items.title,
        yearStart: items.yearStart,
        yearEnd: items.yearEnd,
      })
      .from(items)
      .where(
        and(
          ne(items.id, id),
          isNull(items.mergedIntoId),
          eq(items.status, "published"),
        ),
      )
      .orderBy(asc(items.title))
      .limit(200),
  ]);
  const rating = await getItemRatingSummary(id);

  const categoryKey = isCategoryKey(item.category) ? item.category : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-ink pb-4">
        <div>
          <LocaleLink
            href="/admin/items"
            className="inline-flex min-h-11 items-center font-mono text-[10px] font-bold tracking-[0.12em] text-ink-muted hover:text-brick"
          >
            {copy.back}
          </LocaleLink>
          <h2 className="mt-1 font-serif text-3xl font-black text-ink">
            {item.title}
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {item.coverIsAiGenerated ? (
              <span className="inline-flex min-h-8 items-center border-2 border-ink bg-mustard px-2 font-mono text-[10px] font-black tracking-[0.1em] text-ink">
                {copy.aiBadge}
              </span>
            ) : null}
            <span className="inline-flex min-h-8 items-center border-2 border-ink bg-card px-2 font-mono text-[10px] font-bold tracking-[0.1em] text-ink-muted">
              {item.status === "published" ? copy.published : copy.notPublished}
            </span>
          </div>
          <p className="mt-1 font-mono text-[10px] text-ink-muted">
            {categoryKey ? categoryLabel(categoryKey, locale) : item.category} ·{" "}
            {regionLabel(item.region, locale)} · {item.yearStart}–
            {item.yearEnd} · {item.viewCount} {copy.views} · {item.commentCount}{" "}
            {copy.comments}
            {" · "}
            {copy.rating}{" "}
            {rating.count
              ? format(copy.ratingValue, {
                  avg: rating.average.toFixed(1),
                  count: rating.count,
                })
              : copy.noRating}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LocaleLink href={`/item/${item.id}`} className="btn btn-ghost">
            {copy.viewFront}
          </LocaleLink>
          {!item.mergedIntoId && item.status === "pending" ? (
            <>
              <form action={setItemStatusAction.bind(null, item.id)}>
                <input type="hidden" name="status" value="published" />
                <button type="submit" className="btn btn-primary">
                  {copy.approve}
                </button>
              </form>
              <form action={setItemStatusAction.bind(null, item.id)}>
                <input type="hidden" name="status" value="offline" />
                <button type="submit" className="btn btn-ghost">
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
                value={item.status === "published" ? "offline" : "published"}
              />
              <button type="submit" className="btn btn-primary">
                {item.status === "published"
                  ? copy.takeOffline
                  : copy.bringOnline}
              </button>
            </form>
          ) : null}
        </div>
      </div>

      {search.error ? (
        <p className="notice notice-danger">{search.error}</p>
      ) : null}
      {search.saved ? (
        <p className="notice notice-success">{copy.saved}</p>
      ) : null}
      {search.merged ? (
        <p className="notice notice-success">{copy.mergedDone}</p>
      ) : null}
      {item.mergedIntoId ? (
        <p className="notice notice-muted">
          {copy.mergedPrefix}{" "}
          <LocaleLink
            href={`/admin/items/${item.mergedIntoId}`}
            className="font-bold text-brick underline"
          >
            {item.mergedIntoId}
          </LocaleLink>
          {copy.mergedSuffix}
        </p>
      ) : null}

      <form
        action={updateItemAction.bind(null, item.id)}
        encType="multipart/form-data"
        className="space-y-5 border-[2.5px] border-ink bg-card p-4 shadow-hard-sm sm:p-6"
      >
        <div className="border-b-2 border-ink pb-2">
          <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
            {copy.editStamp}
          </span>
          <h3 className="mt-1 font-serif text-xl font-black text-ink">
            {copy.editTitle}
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="field-label">{copy.fieldTitle}</span>
            <input
              name="title"
              defaultValue={item.title}
              required
              maxLength={120}
              className="field"
            />
          </label>
          <label className="block">
            <span className="field-label">{copy.fieldCategory}</span>
            <select name="category" defaultValue={item.category} className="field">
              {CATEGORY_LIST.map((option) => (
                <option key={option.key} value={option.key}>
                  {categoryLabel(option.key, locale)}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">{copy.fieldRegion}</span>
            <select name="region" defaultValue={item.region} className="field">
              {REGION_LIST.map((option) => (
                <option key={option.key} value={option.key}>
                  {regionLabel(option.key, locale)}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">{copy.yearStart}</span>
            <input
              name="yearStart"
              type="number"
              min={1900}
              max={2100}
              defaultValue={item.yearStart}
              required
              className="field font-mono"
            />
          </label>
          <label className="block">
            <span className="field-label">{copy.yearEnd}</span>
            <input
              name="yearEnd"
              type="number"
              min={1900}
              max={2100}
              defaultValue={item.yearEnd}
              required
              className="field font-mono"
            />
          </label>
          <label className="block">
            <span className="field-label">{copy.fieldStatus}</span>
            <select name="status" defaultValue={item.status} className="field">
              <option value="pending">{copy.statusPending}</option>
              <option value="published">{copy.statusPublished}</option>
              <option value="offline">{copy.statusOffline}</option>
            </select>
          </label>
          <label className="block">
            <span className="field-label">{copy.coverReplace}</span>
            <input
              name="cover"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="field-file"
            />
            {item.coverImageKey ? (
              <span className="mt-2 block text-xs text-ink-muted">
                {copy.currentCover}
                <Link
                  href={publicImageUrl(item.coverImageKey)}
                  target="_blank"
                  className="font-bold text-brick hover:underline"
                >
                  {copy.view}
                </Link>
              </span>
            ) : null}
          </label>
          <label className="flex items-start gap-3 border-2 border-ink bg-paper-deep/40 p-3 sm:col-span-2">
            <input
              name="coverIsAiGenerated"
              type="checkbox"
              defaultChecked={item.coverIsAiGenerated}
              className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#b02a1c]"
            />
            <span className="text-xs leading-6 text-ink-muted">
              <span className="block font-bold text-ink">{copy.aiTitle}</span>
              {copy.aiDesc}
            </span>
          </label>
        </div>

        <label className="block">
          <span className="field-label">{copy.summary}</span>
          <textarea
            name="summary"
            rows={2}
            maxLength={280}
            defaultValue={item.summary ?? ""}
            className="field leading-7"
          />
        </label>

        <label className="block">
          <span className="field-label">{copy.aliases}</span>
          <textarea
            name="aliases"
            rows={3}
            defaultValue={aliases.map((row) => row.alias).join("\n")}
            className="field leading-7"
          />
        </label>

        <label className="block">
          <span className="field-label">{copy.content}</span>
          <textarea
            name="content"
            rows={12}
            defaultValue={item.content}
            required
            className="field leading-7"
          />
        </label>

        <div className="flex justify-end">
          <button type="submit" className="btn btn-primary px-7">
            {copy.save}
          </button>
        </div>
      </form>

      {!item.mergedIntoId ? (
        <section className="border-[2.5px] border-brick bg-brick/5 p-4 shadow-hard-sm sm:p-6">
          <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-brick">
            {copy.dangerStamp}
          </span>
          <h3 className="mt-1 font-serif text-xl font-black text-ink">
            {copy.mergeTitle}
          </h3>
          <p className="mt-1 text-sm leading-6 text-ink-muted">
            {copy.mergeDesc}
          </p>
          <form
            action={mergeItemAction.bind(null, item.id)}
            className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <label className="block flex-1">
              <span className="field-label">{copy.target}</span>
              <select
                name="targetId"
                required
                defaultValue=""
                className="field"
              >
                <option value="" disabled>
                  {copy.chooseTarget}
                </option>
                {targets.map((target) => (
                  <option key={target.id} value={target.id}>
                    {format(copy.targetOption, {
                      title: target.title,
                      start: target.yearStart,
                      end: target.yearEnd,
                    })}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center border-2 border-brick bg-card px-5 text-sm font-bold text-brick shadow-hard-sm transition-colors hover:bg-brick hover:text-paper"
            >
              {copy.confirmMerge}
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
