import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PostActions } from "@/components/post-actions";
import { PostGallery } from "@/components/post-gallery";
import { ReportForm } from "@/components/report-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { UserChip } from "@/components/user-badges";
import { getSessionUser } from "@/lib/auth/session";
import {
  getPostDetail,
  incrementPostView,
  isPostFavorited,
  isPostLiked,
} from "@/lib/posts";
import { getApprovedCounts } from "@/lib/public-users";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const dynamic = "force-dynamic";

type PostPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) return {};

  const post = await getPostDetail(id);
  if (!post) return {};

  const user = await getSessionUser();
  if (post.status !== "visible" && user?.role !== "admin") return {};
  if (post.authorBanned && user?.role !== "admin") return {};

  return {
    title: `${post.title} · 怀旧广场 · 小时候`,
    description: post.excerpt || "小时候怀旧广场帖子",
  };
}

export default async function PostPage({
  params,
  searchParams,
}: PostPageProps) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();

  await connection();
  const search = await searchParams;

  const [post, user] = await Promise.all([
    getPostDetail(id),
    getSessionUser(),
  ]);
  if (!post) notFound();
  if (post.status !== "visible" && user?.role !== "admin") notFound();
  if (post.authorBanned && user?.role !== "admin") notFound();

  if (post.status === "visible" && user?.role !== "admin") {
    await incrementPostView(post.id);
  }

  const contributorIds = [
    post.author.id,
    ...post.comments.map((comment) => comment.author.id),
  ];
  const [liked, favorited, approvedCounts] = await Promise.all([
    user ? isPostLiked(post.id, user.id) : Promise.resolve(false),
    user ? isPostFavorited(post.id, user.id) : Promise.resolve(false),
    getApprovedCounts(contributorIds),
  ]);

  const published = readParam(search.published) === "1";
  const commentErrorRaw = readParam(search.commentError);
  const commentError =
    commentErrorRaw === "forbidden"
      ? "只能删除自己的评论"
      : commentErrorRaw === "notfound"
        ? "评论不存在或已删除"
        : commentErrorRaw;
  const commentNotice = readParam(search.commentNotice);
  const postDeleteError =
    readParam(search.postDeleteError) === "forbidden"
      ? "只能删除自己发布的帖子"
      : null;
  const reportNotice = readParam(search.report);
  const reportError = readParam(search.reportError);

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <nav
            aria-label="面包屑"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted"
          >
            <Link
              href="/"
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              首页
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/plaza"
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              怀旧广场
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{post.title}</span>
          </nav>

          {post.status !== "visible" ? (
            <p className="notice notice-danger mt-4">
              当前帖子状态为「
              {post.status === "hidden" ? "已隐藏" : "已删除"}
              」，仅管理员可见。
            </p>
          ) : null}
          {published ? (
            <p role="status" className="notice notice-success mt-4">
              发布成功，已经公开在怀旧广场。
            </p>
          ) : null}
          {reportNotice === "ok" ? (
            <p role="status" className="notice notice-success mt-4">
              举报已提交，管理员会尽快处理。
            </p>
          ) : null}
          {reportError ? (
            <p role="alert" className="notice notice-danger mt-4">
              {reportError}
            </p>
          ) : null}
          {postDeleteError ? (
            <p role="alert" className="notice notice-danger mt-4">
              {postDeleteError}
            </p>
          ) : null}
          {commentNotice === "deleted" ? (
            <p role="status" className="notice notice-success mt-4">
              评论已删除，回应数已同步更新。
            </p>
          ) : null}

          <article className="mt-5">
            <header className="border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="border-2 border-ink bg-brick px-2.5 py-1 text-xs font-bold text-paper">
                  广场
                </span>
                <span className="border-2 border-ink bg-mustard px-2.5 py-1 font-mono text-[10px] font-bold text-ink">
                  热度 {post.hotScore.toFixed(1)}
                </span>
                <time
                  dateTime={post.createdAt.toISOString()}
                  className="font-mono text-[10px] text-ink-muted"
                >
                  {formatDate(post.createdAt)}
                </time>
              </div>

              <h1 className="mt-4 font-serif text-4xl font-black leading-[1.1] text-ink sm:text-5xl">
                {post.title}
              </h1>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y-2 border-dashed border-ink/30 py-3">
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-ink-muted">
                    发帖人 / AUTHOR
                  </p>
                  <div className="mt-2">
                    <UserChip
                      username={post.author.username}
                      avatarUrl={post.author.avatarUrl}
                      birthday={post.author.birthday}
                      approvedCount={approvedCounts.get(post.author.id) ?? 0}
                      deleted={Boolean(post.author.deletedAt)}
                    />
                  </div>
                </div>
                <p className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] font-bold text-ink-muted">
                  <span>看过 {post.viewCount}</span>
                  <span>记得 {post.likeCount}</span>
                  <span>旧藏 {post.favoriteCount}</span>
                  <span>回应 {post.commentCount}</span>
                </p>
              </div>

              {post.status === "visible" ? (
                <div className="mt-5">
                  <PostActions
                    postId={post.id}
                    initialLiked={liked}
                    initialFavorited={favorited}
                    initialLikeCount={post.likeCount}
                    initialFavoriteCount={post.favoriteCount}
                    isLoggedIn={Boolean(user)}
                    loginHref={`/login?next=/plaza/${post.id}`}
                  />
                  {user && user.id !== post.author.id ? (
                    <ReportForm
                      targetType="post"
                      targetId={post.id}
                      next={`/plaza/${post.id}`}
                      className="mt-4 rounded-none"
                    />
                  ) : null}
                  {user && user.id === post.author.id ? (
                    <details className="mt-4 border-2 border-dashed border-brick/50 bg-paper/70">
                      <summary className="flex min-h-11 cursor-pointer select-none items-center gap-2 px-3 font-mono text-[11px] font-bold tracking-[0.08em] text-ink-muted marker:text-brick hover:text-brick">
                        管理这条帖子
                      </summary>
                      <div className="border-t-2 border-dashed border-ink/30 p-3">
                        <p className="text-xs leading-5 text-ink-muted">
                          删除后帖子会从广场和公开列表移除；管理员仍可在后台查看和处置。
                        </p>
                        <form
                          action={`/api/v1/posts/${post.id}/delete`}
                          method="post"
                          className="mt-3"
                        >
                          <button type="submit" className="btn btn-danger">
                            确认删除帖子
                          </button>
                        </form>
                      </div>
                    </details>
                  ) : null}
                  {user && user.id === post.author.id ? (
                    <p className="mt-2 font-mono text-[10px] text-ink-muted">
                      作者可以删除自己的帖子；删除后不可在站内恢复。
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-5 text-xs text-ink-muted">
                  帖子未公开，暂不开放互动。
                </p>
              )}
            </header>

            <div className="mt-6 border-[2.5px] border-ink bg-card p-5 shadow-hard-sm sm:p-7">
              <PostGallery title={post.title} images={post.images} />
              <div className="whitespace-pre-line text-base leading-8 text-ink">
                {post.content}
              </div>
            </div>
          </article>

          <section
            id="comments"
            aria-labelledby="post-comments-title"
            className="mt-10 scroll-mt-24"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-3">
              <h2
                id="post-comments-title"
                className="font-serif text-2xl font-black text-ink sm:text-3xl"
              >
                大家接着说
              </h2>
              <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted">
                {post.commentCount} 条回应
              </span>
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              一级评论，按时间倒序；点赞叫「我也记得」，收藏叫「收进旧藏」。
            </p>

            {commentError ? (
              <p role="alert" className="notice notice-danger mt-4">
                {commentError}
              </p>
            ) : null}

            {user ? (
              <form
                action={`/api/v1/posts/${post.id}/comments`}
                method="post"
                className="mt-4 border-[2.5px] border-ink bg-card p-4 shadow-hard-sm sm:p-5"
              >
                <label className="block">
                  <span className="field-label">说点什么</span>
                  <textarea
                    name="content"
                    required
                    rows={3}
                    maxLength={1000}
                    placeholder="你记得的，可能正是别人想找的……"
                    className="field leading-7"
                  />
                </label>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-ink-muted">
                    以 {user.username} 的身份回应。
                  </span>
                  <button type="submit" className="btn btn-primary">
                    留下回应
                  </button>
                </div>
              </form>
            ) : (
              <p className="notice notice-muted mt-4">
                <Link
                  href={`/login?next=/plaza/${post.id}`}
                  className="font-bold text-brick underline decoration-2 underline-offset-4"
                >
                  登录
                </Link>{" "}
                后可以回应这条往事。
              </p>
            )}

            {post.comments.length > 0 ? (
              <ol className="mt-6 space-y-4">
                {post.comments.map((comment) => (
                  <li
                    key={comment.id}
                    className="border-2 border-ink bg-card p-4 shadow-hard-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/20 pb-2">
                      <UserChip
                        username={comment.author.username}
                        avatarUrl={comment.author.avatarUrl}
                        birthday={comment.author.birthday}
                        approvedCount={
                          approvedCounts.get(comment.author.id) ?? 0
                        }
                        compact
                        deleted={Boolean(comment.author.deletedAt)}
                      />
                      <time
                        dateTime={comment.createdAt.toISOString()}
                        className="font-mono text-[10px] text-ink-muted"
                      >
                        {formatDate(comment.createdAt)}
                      </time>
                    </div>
                    <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink">
                      {comment.content}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-ink/25 pt-3">
                      {user && user.id === comment.author.id ? (
                        <form
                          action={`/api/v1/post-comments/${comment.id}/delete`}
                          method="post"
                        >
                          <button
                            type="submit"
                            className="inline-flex min-h-11 items-center border-b border-transparent px-1 text-[11px] font-bold text-ink-muted transition-colors hover:border-brick hover:text-brick"
                          >
                            删除我的评论
                          </button>
                        </form>
                      ) : (
                        <span />
                      )}
                      {user && user.id !== comment.author.id ? (
                        <ReportForm
                          targetType="post_comment"
                          targetId={comment.id}
                          next={`/plaza/${post.id}`}
                          anchor="comments"
                        />
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 border-2 border-dashed border-ink bg-card/60 p-5 text-sm text-ink-muted">
                还没有回应。第一个说「我也记得」的人，可以是你。
              </p>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
