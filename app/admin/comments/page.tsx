import Link from "next/link";
import { count, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { commentImages, comments, items, users } from "@/db/schema";
import { commentAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  visible: "可见",
  hidden: "已隐藏",
  deleted: "已删除",
};

function statusTone(status: string) {
  if (status === "visible") return "bg-moss text-paper";
  if (status === "hidden") return "bg-mustard text-ink";
  return "bg-paper-deep text-ink-muted";
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export default async function AdminCommentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; updated?: string }>;
}) {
  const params = await searchParams;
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
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .innerJoin(items, eq(comments.itemId, items.id))
    .where(statusFilter ? eq(comments.status, statusFilter) : undefined)
    .orderBy(desc(comments.createdAt))
    .limit(200);

  const ids = rows.map((row) => row.id);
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
          <p className="eyebrow text-brick">COMMENTS / 评论</p>
          <h2 className="mt-2 font-serif text-3xl font-black text-ink">
            评论管理
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            隐藏会保留图片；删除会同步清除评论图片文件，且不可恢复。
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          {[
            ["全部", "/admin/comments"],
            ["可见", "/admin/comments?status=visible"],
            ["隐藏", "/admin/comments?status=hidden"],
            ["删除", "/admin/comments?status=deleted"],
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

      {params.updated ? (
        <p className="notice notice-success">评论状态已更新。</p>
      ) : null}

      <div className="space-y-3">
        {rows.map((comment) => (
          <article
            key={comment.id}
            className="border-2 border-ink bg-card p-4 shadow-hard-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-ink-muted">
                {comment.username} · {formatDate(comment.createdAt)} ·{" "}
                {imageCountMap.get(comment.id) ?? 0} 张图
              </span>
              <span
                className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${statusTone(
                  comment.status,
                )}`}
              >
                {STATUS_LABELS[comment.status] ?? comment.status}
              </span>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink">
              {comment.content || "（仅图片）"}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/25 pt-3 text-xs">
              <Link
                href={`/item/${comment.itemId}#comments`}
                className="inline-flex min-h-11 items-center border-2 border-ink px-3 font-bold text-ink-muted hover:bg-mustard hover:text-ink"
              >
                {comment.itemTitle}
              </Link>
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
                      {comment.status === "visible" ? "隐藏" : "恢复可见"}
                    </button>
                  </form>
                  <form action={commentAction.bind(null, comment.id)}>
                    <input type="hidden" name="action" value="delete" />
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center border-2 border-brick px-3 font-bold text-brick hover:bg-brick hover:text-paper"
                    >
                      删除（含图片）
                    </button>
                  </form>
                </>
              ) : null}
            </div>
          </article>
        ))}
        {rows.length === 0 ? (
          <p className="border-2 border-dashed border-ink bg-card/60 p-6 text-center text-sm text-ink-muted">
            当前筛选下没有评论。
          </p>
        ) : null}
      </div>
    </div>
  );
}
