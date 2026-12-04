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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-ink">评论管理</h2>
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
          评论状态已更新。
        </p>
      ) : null}

      <div className="space-y-3">
        {rows.map((comment) => (
          <article
            key={comment.id}
            className="rounded-xl border border-line bg-card p-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-ink-muted">
              <span>
                {comment.username} · {formatDate(comment.createdAt)} ·{" "}
                {imageCountMap.get(comment.id) ?? 0} 张图
              </span>
              <span className="rounded-full border border-line px-2 py-0.5">
                {STATUS_LABELS[comment.status] ?? comment.status}
              </span>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink">
              {comment.content || "（仅图片）"}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3 text-xs">
              <Link
                href={`/item/${comment.itemId}#comments`}
                className="inline-flex min-h-9 items-center rounded-md border border-line px-3 text-ink-muted hover:text-brick"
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
                      className="inline-flex min-h-9 items-center rounded-md border border-line px-3 text-ink-muted hover:border-brick/40 hover:text-brick"
                    >
                      {comment.status === "visible" ? "隐藏" : "恢复可见"}
                    </button>
                  </form>
                  <form action={commentAction.bind(null, comment.id)}>
                    <input type="hidden" name="action" value="delete" />
                    <button
                      type="submit"
                      className="inline-flex min-h-9 items-center rounded-md border border-brick/30 px-3 text-brick hover:bg-brick hover:text-white"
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
          <p className="rounded-xl border border-dashed border-line bg-card/60 p-6 text-center text-sm text-ink-muted">
            当前筛选下没有评论。
          </p>
        ) : null}
      </div>
    </div>
  );
}
