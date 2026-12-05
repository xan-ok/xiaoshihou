import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { postStatusAction } from "@/app/admin/actions";
import { db } from "@/db";
import { posts, users } from "@/db/schema";

export const dynamic = "force-dynamic";

type AdminPostsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const STATUS_LABELS: Record<string, string> = {
  visible: "已公开",
  hidden: "已隐藏",
  deleted: "已删除",
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function statusClass(status: string) {
  if (status === "visible") return "bg-moss text-paper";
  if (status === "hidden") return "bg-mustard text-ink";
  return "bg-brick text-paper";
}

export default async function AdminPostsPage({
  searchParams,
}: AdminPostsPageProps) {
  const search = await searchParams;
  const requested = readParam(search.status);
  const status =
    requested === "visible" ||
    requested === "hidden" ||
    requested === "deleted"
      ? requested
      : null;
  const updated = readParam(search.updated);
  const error = readParam(search.error);

  const [rows, statusCounts] = await Promise.all([
    db
      .select({
        id: posts.id,
        title: posts.title,
        status: posts.status,
        createdAt: posts.createdAt,
        viewCount: posts.viewCount,
        likeCount: posts.likeCount,
        favoriteCount: posts.favoriteCount,
        commentCount: posts.commentCount,
        username: users.username,
      })
      .from(posts)
      .innerJoin(users, eq(posts.authorId, users.id))
      .where(status ? eq(posts.status, status) : undefined)
      .orderBy(desc(posts.createdAt)),
    db
      .select({ status: posts.status, total: count() })
      .from(posts)
      .groupBy(posts.status),
  ]);

  const counts = new Map(
    statusCounts.map((row) => [row.status, Number(row.total)]),
  );
  const total = [...counts.values()].reduce((sum, value) => sum + value, 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-[2.5px] border-ink pb-4">
        <div>
          <span className="stamp text-ink-muted">PLAZA MODERATION</span>
          <h2 className="mt-2 font-serif text-3xl font-black text-ink sm:text-4xl">
            广场帖子
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            发布即公开；这里只做事后隐藏或删除。删除后可恢复。
          </p>
        </div>
        <Link href="/plaza" className="btn btn-ghost">
          查看广场 →
        </Link>
      </div>

      {updated ? (
        <p role="status" className="notice notice-success mt-4">
          帖子状态已更新为「{STATUS_LABELS[updated] ?? updated}」。
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="notice notice-danger mt-4">
          操作失败：{error}
        </p>
      ) : null}

      <nav aria-label="帖子状态筛选" className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/admin/posts"
          aria-current={!status ? "page" : undefined}
          className={`inline-flex min-h-11 items-center border-2 border-ink px-3 text-sm font-bold ${
            !status ? "bg-ink text-paper" : "bg-card text-ink hover:bg-mustard"
          }`}
        >
          全部 {total}
        </Link>
        {(["visible", "hidden", "deleted"] as const).map((value) => (
          <Link
            key={value}
            href={`/admin/posts?status=${value}`}
            aria-current={status === value ? "page" : undefined}
            className={`inline-flex min-h-11 items-center border-2 border-ink px-3 text-sm font-bold ${
              status === value
                ? "bg-ink text-paper"
                : "bg-card text-ink hover:bg-mustard"
            }`}
          >
            {STATUS_LABELS[value]} {counts.get(value) ?? 0}
          </Link>
        ))}
      </nav>

      {rows.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {rows.map((post) => (
            <li
              key={post.id}
              className="border-2 border-ink bg-card p-4 shadow-hard-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${statusClass(
                        post.status,
                      )}`}
                    >
                      {STATUS_LABELS[post.status] ?? post.status}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">
                      {formatDate(post.createdAt)}
                    </span>
                  </div>
                  <Link
                    href={`/plaza/${post.id}`}
                    className="mt-2 block break-words font-serif text-xl font-black text-ink hover:text-brick"
                  >
                    {post.title}
                  </Link>
                  <p className="mt-1 font-mono text-[10px] text-ink-muted">
                    发帖人 {post.username} · 看过 {post.viewCount} · 记得{" "}
                    {post.likeCount} · 旧藏 {post.favoriteCount} · 回应{" "}
                    {post.commentCount}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {post.status !== "visible" ? (
                    <form action={postStatusAction.bind(null, post.id)}>
                      <input type="hidden" name="status" value="visible" />
                      <button type="submit" className="btn btn-ghost">
                        恢复公开
                      </button>
                    </form>
                  ) : (
                    <form action={postStatusAction.bind(null, post.id)}>
                      <input type="hidden" name="status" value="hidden" />
                      <button type="submit" className="btn btn-ghost">
                        隐藏
                      </button>
                    </form>
                  )}
                  {post.status !== "deleted" ? (
                    <form action={postStatusAction.bind(null, post.id)}>
                      <input type="hidden" name="status" value="deleted" />
                      <button type="submit" className="btn btn-danger">
                        删除
                      </button>
                    </form>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="notice notice-muted mt-4">
          当前筛选下没有帖子。
        </p>
      )}
    </div>
  );
}
