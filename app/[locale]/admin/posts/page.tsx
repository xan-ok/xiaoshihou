import { count, desc, eq } from "drizzle-orm";
import { postStatusAction } from "@/lib/admin-actions";
import { LocaleLink } from "@/components/locale-link";
import { db } from "@/db";
import { posts, users } from "@/db/schema";
import type { Locale, LocalizedCopy } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

type AdminPostsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const COPY = {
  "zh-cn": {
    stamp: "PLAZA MODERATION",
    title: "广场帖子",
    intro: "发布即公开；这里只做事后隐藏或删除。删除后可恢复。",
    viewPlaza: "查看广场 →",
    updated: "帖子状态已更新为「{status}」。",
    errorPrefix: "操作失败：",
    errorId: "帖子 ID 不合法",
    errorStatus: "帖子状态不合法",
    filterLabel: "帖子状态筛选",
    all: "全部",
    author: "发帖人",
    views: "看过",
    likes: "记得",
    favorites: "旧藏",
    comments: "回应",
    restore: "恢复公开",
    hide: "隐藏",
    delete: "删除",
    empty: "当前筛选下没有帖子。",
  },
  "zh-tw": {
    stamp: "PLAZA MODERATION",
    title: "廣場貼文",
    intro: "發布即公開；這裡只做事後隱藏或刪除。刪除後可復原。",
    viewPlaza: "查看廣場 →",
    updated: "貼文狀態已更新為「{status}」。",
    errorPrefix: "操作失敗：",
    errorId: "貼文 ID 不合法",
    errorStatus: "貼文狀態不合法",
    filterLabel: "貼文狀態篩選",
    all: "全部",
    author: "發文者",
    views: "看過",
    likes: "記得",
    favorites: "舊藏",
    comments: "回應",
    restore: "恢復公開",
    hide: "隱藏",
    delete: "刪除",
    empty: "目前篩選下沒有貼文。",
  },
  en: {
    stamp: "PLAZA MODERATION",
    title: "Plaza posts",
    intro:
      "Posts go live immediately; moderation only hides or deletes afterward. Deleted posts can be restored.",
    viewPlaza: "View plaza →",
    updated: "Post status updated to “{status}”.",
    errorPrefix: "Action failed: ",
    errorId: "Invalid post ID",
    errorStatus: "Invalid post status",
    filterLabel: "Post status filter",
    all: "All",
    author: "Author",
    views: "Views",
    likes: "Likes",
    favorites: "Saved",
    comments: "Replies",
    restore: "Restore public",
    hide: "Hide",
    delete: "Delete",
    empty: "No posts match this filter.",
  },
} as const;

const STATUS_LABELS: Record<string, LocalizedCopy<string>> = {
  visible: { "zh-cn": "已公开", "zh-tw": "已公開", en: "Public" },
  hidden: { "zh-cn": "已隐藏", "zh-tw": "已隱藏", en: "Hidden" },
  deleted: { "zh-cn": "已删除", "zh-tw": "已刪除", en: "Deleted" },
};

const INTL_LOCALE: Record<Locale, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  en: "en-US",
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function statusLabel(status: string, locale: Locale) {
  return STATUS_LABELS[status]?.[locale] ?? status;
}

type Copy = (typeof COPY)[Locale];

function errorText(code: string, copy: Copy) {
  if (code === "id") return copy.errorId;
  if (code === "status") return copy.errorStatus;
  return code;
}

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function statusClass(status: string) {
  if (status === "visible") return "bg-moss text-paper";
  if (status === "hidden") return "bg-mustard text-ink";
  return "bg-brick text-paper";
}

export default async function AdminPostsPage({
  searchParams,
}: AdminPostsPageProps) {
  const [search, locale] = await Promise.all([searchParams, getLocale()]);
  const copy = COPY[locale];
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
          <span className="stamp text-ink-muted">{copy.stamp}</span>
          <h2 className="mt-2 font-serif text-3xl font-black text-ink sm:text-4xl">
            {copy.title}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{copy.intro}</p>
        </div>
        <LocaleLink href="/plaza" className="btn btn-ghost">
          {copy.viewPlaza}
        </LocaleLink>
      </div>

      {updated ? (
        <p role="status" className="notice notice-success mt-4">
          {format(copy.updated, {
            status: STATUS_LABELS[updated]?.[locale] ?? updated,
          })}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="notice notice-danger mt-4">
          {copy.errorPrefix}
          {errorText(error, copy)}
        </p>
      ) : null}

      <nav aria-label={copy.filterLabel} className="mt-4 flex flex-wrap gap-2">
        <LocaleLink
          href="/admin/posts"
          aria-current={!status ? "page" : undefined}
          className={`inline-flex min-h-11 items-center border-2 border-ink px-3 text-sm font-bold ${
            !status ? "bg-ink text-paper" : "bg-card text-ink hover:bg-mustard"
          }`}
        >
          {copy.all} {total}
        </LocaleLink>
        {(["visible", "hidden", "deleted"] as const).map((value) => (
          <LocaleLink
            key={value}
            href={`/admin/posts?status=${value}`}
            aria-current={status === value ? "page" : undefined}
            className={`inline-flex min-h-11 items-center border-2 border-ink px-3 text-sm font-bold ${
              status === value
                ? "bg-ink text-paper"
                : "bg-card text-ink hover:bg-mustard"
            }`}
          >
            {statusLabel(value, locale)} {counts.get(value) ?? 0}
          </LocaleLink>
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
                      {statusLabel(post.status, locale)}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">
                      {formatDate(post.createdAt, locale)}
                    </span>
                  </div>
                  <LocaleLink
                    href={`/plaza/${post.id}`}
                    className="mt-2 block break-words font-serif text-xl font-black text-ink hover:text-brick"
                  >
                    {post.title}
                  </LocaleLink>
                  <p className="mt-1 font-mono text-[10px] text-ink-muted">
                    {copy.author} {post.username} · {copy.views} {post.viewCount}{" "}
                    · {copy.likes} {post.likeCount} · {copy.favorites}{" "}
                    {post.favoriteCount} · {copy.comments} {post.commentCount}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {post.status !== "visible" ? (
                    <form action={postStatusAction.bind(null, post.id)}>
                      <input type="hidden" name="status" value="visible" />
                      <button type="submit" className="btn btn-ghost">
                        {copy.restore}
                      </button>
                    </form>
                  ) : (
                    <form action={postStatusAction.bind(null, post.id)}>
                      <input type="hidden" name="status" value="hidden" />
                      <button type="submit" className="btn btn-ghost">
                        {copy.hide}
                      </button>
                    </form>
                  )}
                  {post.status !== "deleted" ? (
                    <form action={postStatusAction.bind(null, post.id)}>
                      <input type="hidden" name="status" value="deleted" />
                      <button type="submit" className="btn btn-danger">
                        {copy.delete}
                      </button>
                    </form>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="notice notice-muted mt-4">{copy.empty}</p>
      )}
    </div>
  );
}
