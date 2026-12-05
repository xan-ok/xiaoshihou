import { count, desc, eq, inArray } from "drizzle-orm";
import { commentAction } from "@/lib/admin-actions";
import { LocaleLink } from "@/components/locale-link";
import { db } from "@/db";
import { commentImages, comments, items, users } from "@/db/schema";
import type { Locale, LocalizedCopy } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    eyebrow: "COMMENTS / 评论",
    title: "评论管理",
    intro: "隐藏会保留图片；删除会同步清除评论图片文件，且不可恢复。",
    all: "全部",
    visible: "可见",
    hidden: "隐藏",
    deleted: "删除",
    updated: "评论状态已更新。",
    images: "{count} 张图",
    imageOnly: "（仅图片）",
    hide: "隐藏",
    restore: "恢复可见",
    deleteWithImages: "删除（含图片）",
    empty: "当前筛选下没有评论。",
  },
  "zh-tw": {
    eyebrow: "COMMENTS / 評論",
    title: "評論管理",
    intro: "隱藏會保留圖片；刪除會同步清除評論圖片檔案，且無法復原。",
    all: "全部",
    visible: "可見",
    hidden: "隱藏",
    deleted: "刪除",
    updated: "評論狀態已更新。",
    images: "{count} 張圖",
    imageOnly: "（僅圖片）",
    hide: "隱藏",
    restore: "恢復可見",
    deleteWithImages: "刪除（含圖片）",
    empty: "目前篩選下沒有評論。",
  },
  en: {
    eyebrow: "COMMENTS",
    title: "Comment management",
    intro:
      "Hiding keeps images; deleting also removes the comment image files and cannot be undone.",
    all: "All",
    visible: "Visible",
    hidden: "Hidden",
    deleted: "Deleted",
    updated: "Comment status updated.",
    images: "{count} images",
    imageOnly: "(Image only)",
    hide: "Hide",
    restore: "Restore visible",
    deleteWithImages: "Delete (with images)",
    empty: "No comments match this filter.",
  },
} as const;

const STATUS_LABELS: Record<string, LocalizedCopy<string>> = {
  visible: { "zh-cn": "可见", "zh-tw": "可見", en: "Visible" },
  hidden: { "zh-cn": "已隐藏", "zh-tw": "已隱藏", en: "Hidden" },
  deleted: { "zh-cn": "已删除", "zh-tw": "已刪除", en: "Deleted" },
};

const INTL_LOCALE: Record<Locale, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  en: "en-US",
};

function statusTone(status: string) {
  if (status === "visible") return "bg-moss text-paper";
  if (status === "hidden") return "bg-mustard text-ink";
  return "bg-paper-deep text-ink-muted";
}

function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "short",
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

export default async function AdminCommentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; updated?: string }>;
}) {
  const [params, locale] = await Promise.all([searchParams, getLocale()]);
  const copy = COPY[locale];
  const statusFilter =
    params.status === "visible" ||
    params.status === "hidden" ||
    params.status === "deleted"
      ? params.status
      : undefined;

  const rows = await db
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
    .where(statusFilter ? eq(comments.status, statusFilter) : undefined)
    .orderBy(desc(comments.createdAt))
    .limit(200);

  const ids = rows.map((row) => row.id);
  const localizedRows = rows.map(
    ({ itemTitleEn, itemTitleZhTw, ...row }) => ({
      ...row,
      itemTitle:
        locale === "zh-tw"
          ? (itemTitleZhTw ?? row.itemTitle)
          : locale === "en"
            ? (itemTitleEn ?? row.itemTitle)
            : row.itemTitle,
    }),
  );
  const imageCounts =
    ids.length > 0
      ? await db
          .select({
            commentId: commentImages.commentId,
            total: count(),
          })
          .from(commentImages)
          .where(inArray(commentImages.commentId, ids))
          .groupBy(commentImages.commentId)
      : [];
  const imageCountMap = new Map(
    imageCounts.map((row) => [row.commentId, Number(row.total)]),
  );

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
            [copy.all, "/admin/comments"],
            [copy.visible, "/admin/comments?status=visible"],
            [copy.hidden, "/admin/comments?status=hidden"],
            [copy.deleted, "/admin/comments?status=deleted"],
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

      {params.updated ? (
        <p className="notice notice-success">{copy.updated}</p>
      ) : null}

      <div className="space-y-3">
        {localizedRows.map((comment) => (
          <article
            key={comment.id}
            className="border-2 border-ink bg-card p-4 shadow-hard-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-ink-muted">
                {comment.username} · {formatDate(comment.createdAt, locale)} ·{" "}
                {format(copy.images, {
                  count: imageCountMap.get(comment.id) ?? 0,
                })}
              </span>
              <span
                className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${statusTone(
                  comment.status,
                )}`}
              >
                {statusLabel(comment.status, locale)}
              </span>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink">
              {comment.content || copy.imageOnly}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/25 pt-3 text-xs">
              <LocaleLink
                href={`/item/${comment.itemId}#comments`}
                className="inline-flex min-h-11 items-center border-2 border-ink px-3 font-bold text-ink-muted hover:bg-mustard hover:text-ink"
              >
                {comment.itemTitle}
              </LocaleLink>
              {comment.status !== "deleted" ? (
                <>
                  <form action={commentAction.bind(null, comment.id)}>
                    <input
                      type="hidden"
                      name="action"
                      value={
                        comment.status === "visible" ? "hidden" : "visible"
                      }
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center border-2 border-ink px-3 font-bold text-ink-muted hover:bg-mustard hover:text-ink"
                    >
                      {comment.status === "visible" ? copy.hide : copy.restore}
                    </button>
                  </form>
                  <form action={commentAction.bind(null, comment.id)}>
                    <input type="hidden" name="action" value="delete" />
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center border-2 border-brick px-3 font-bold text-brick hover:bg-brick hover:text-paper"
                    >
                      {copy.deleteWithImages}
                    </button>
                  </form>
                </>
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
    </div>
  );
}
