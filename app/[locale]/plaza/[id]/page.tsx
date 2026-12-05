import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { LocaleLink } from "@/components/locale-link";
import { PostActions } from "@/components/post-actions";
import { PostGallery } from "@/components/post-gallery";
import { ReportForm } from "@/components/report-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { UserChip } from "@/components/user-badges";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import {
  getPostDetail,
  incrementPostView,
  isPostFavorited,
  isPostLiked,
} from "@/lib/posts";
import { getApprovedCounts } from "@/lib/public-users";
import type { Locale } from "@/lib/i18n/config";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    metaTitle: "{title} · 怀旧广场 · 小时候",
    metaFallback: "小时候怀旧广场帖子",
    breadcrumb: "面包屑",
    home: "首页",
    plaza: "怀旧广场",
    hiddenNotice: "当前帖子状态为「已隐藏」，仅管理员可见。",
    deletedNotice: "当前帖子状态为「已删除」，仅管理员可见。",
    published: "发布成功，已经公开在怀旧广场。",
    reportOk: "举报已提交，管理员会尽快处理。",
    commentDeleted: "评论已删除，回应数已同步更新。",
    badgePlaza: "广场",
    heat: "热度 {score}",
    authorStamp: "发帖人 / AUTHOR",
    views: "看过 {count}",
    likes: "记得 {count}",
    favorites: "旧藏 {count}",
    comments: "回应 {count}",
    managePost: "管理这条帖子",
    deleteNote:
      "删除后帖子会从广场和公开列表移除；管理员仍可在后台查看和处置。",
    deletePost: "确认删除帖子",
    authorDeleteNote: "作者可以删除自己的帖子；删除后不可在站内恢复。",
    notPublic: "帖子未公开，暂不开放互动。",
    commentsTitle: "大家接着说",
    commentsCount: "{count} 条回应",
    commentsNote: "一级评论，按时间倒序；点赞叫「我也记得」，收藏叫「收进旧藏」。",
    commentForbidden: "只能删除自己的评论",
    commentNotFound: "评论不存在或已删除",
    postDeleteForbidden: "只能删除自己发布的帖子",
    commentField: "说点什么",
    commentPlaceholder: "你记得的，可能正是别人想找的……",
    commentAs: "以 {name} 的身份回应。",
    submitComment: "留下回应",
    login: "登录",
    loginCommentSuffix: " 后可以回应这条往事。",
    deleteComment: "删除我的评论",
    noComments: "还没有回应。第一个说「我也记得」的人，可以是你。",
  },
  "zh-tw": {
    metaTitle: "{title} · 懷舊廣場 · 小時候",
    metaFallback: "小時候懷舊廣場貼文",
    breadcrumb: "麵包屑",
    home: "首頁",
    plaza: "懷舊廣場",
    hiddenNotice: "目前貼文狀態為「已隱藏」，僅管理員可見。",
    deletedNotice: "目前貼文狀態為「已刪除」，僅管理員可見。",
    published: "發布成功，已經公開在懷舊廣場。",
    reportOk: "檢舉已送出，管理員會盡快處理。",
    commentDeleted: "評論已刪除，回應數已同步更新。",
    badgePlaza: "廣場",
    heat: "熱度 {score}",
    authorStamp: "發文者 / AUTHOR",
    views: "看過 {count}",
    likes: "記得 {count}",
    favorites: "舊藏 {count}",
    comments: "回應 {count}",
    managePost: "管理這則貼文",
    deleteNote:
      "刪除後貼文會從廣場和公開列表移除；管理員仍可在後台查看和處置。",
    deletePost: "確認刪除貼文",
    authorDeleteNote: "作者可以刪除自己的貼文；刪除後不可在站內復原。",
    notPublic: "貼文未公開，暫不開放互動。",
    commentsTitle: "大家接著說",
    commentsCount: "{count} 則回應",
    commentsNote:
      "一級評論，依時間倒序；按讚叫「我也記得」，收藏叫「收進舊藏」。",
    commentForbidden: "只能刪除自己的評論",
    commentNotFound: "評論不存在或已刪除",
    postDeleteForbidden: "只能刪除自己發布的貼文",
    commentField: "說點什麼",
    commentPlaceholder: "你記得的，可能正是別人想找的……",
    commentAs: "以 {name} 的身分回應。",
    submitComment: "留下回應",
    login: "登入",
    loginCommentSuffix: " 後可以回應這則貼文。",
    deleteComment: "刪除我的評論",
    noComments: "還沒有回應。第一個說「我也記得」的人，可以是你。",
  },
  en: {
    metaTitle: "{title} · Nostalgia Plaza · Childhood",
    metaFallback: "A Childhood nostalgia plaza post",
    breadcrumb: "Breadcrumb",
    home: "Home",
    plaza: "Nostalgia Plaza",
    hiddenNotice: "This post is currently “Hidden” and visible to admins only.",
    deletedNotice: "This post is currently “Deleted” and visible to admins only.",
    published: "Published. It is now public in the nostalgia plaza.",
    reportOk: "Report submitted. Admins will review it soon.",
    commentDeleted: "Comment deleted. The reply count has been updated.",
    badgePlaza: "Plaza",
    heat: "Heat {score}",
    authorStamp: "AUTHOR",
    views: "Views {count}",
    likes: "Remembered {count}",
    favorites: "Saved {count}",
    comments: "Replies {count}",
    managePost: "Manage this post",
    deleteNote:
      "Once deleted, the post is removed from the plaza and public lists; admins can still see and handle it in the dashboard.",
    deletePost: "Delete post",
    authorDeleteNote:
      "Authors can delete their own posts; deleted posts cannot be restored on the site.",
    notPublic: "This post is not public, so interactions are closed.",
    commentsTitle: "Keep it going",
    commentsCount: "{count} replies",
    commentsNote:
      "Top-level comments, newest first. Likes are “I remember”; saves are “Into the old collection”.",
    commentForbidden: "You can only delete your own comments",
    commentNotFound: "The comment no longer exists or has been deleted",
    postDeleteForbidden: "You can only delete your own posts",
    commentField: "Say something",
    commentPlaceholder:
      "What you remember may be exactly what someone is looking for…",
    commentAs: "Replying as {name}.",
    submitComment: "Leave a reply",
    login: "Log in",
    loginCommentSuffix: " to reply to this memory.",
    deleteComment: "Delete my comment",
    noComments:
      "No replies yet. You can be the first to say “I remember.”",
  },
} as const;

const INTL_LOCALE: Record<Locale, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  en: "en-US",
};

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

type PostPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) return {};

  const locale = await getLocale();
  const post = await getPostDetail(id);
  if (!post) return {};

  const user = await getSessionUser();
  if (post.status !== "visible" && user?.role !== "admin") return {};
  if (post.authorBanned && user?.role !== "admin") return {};

  return {
    title: format(COPY[locale].metaTitle, { title: post.title }),
    description: post.excerpt || COPY[locale].metaFallback,
  };
}

export default async function PostPage({
  params,
  searchParams,
}: PostPageProps) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();

  await connection();
  const locale = await getLocale();
  const copy = COPY[locale];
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

  const postHref = `/${locale}/plaza/${post.id}`;
  const loginHref = `/${locale}/login?next=${encodeURIComponent(postHref)}`;
  const published = readParam(search.published) === "1";
  const commentErrorRaw = readParam(search.commentError);
  const commentError =
    commentErrorRaw === "forbidden"
      ? copy.commentForbidden
      : commentErrorRaw === "notfound"
        ? copy.commentNotFound
        : commentErrorRaw;
  const commentNotice = readParam(search.commentNotice);
  const postDeleteError =
    readParam(search.postDeleteError) === "forbidden"
      ? copy.postDeleteForbidden
      : null;
  const reportNotice = readParam(search.report);
  const reportError = readParam(search.reportError);

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <nav
            aria-label={copy.breadcrumb}
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted"
          >
            <LocaleLink
              href="/"
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              {copy.home}
            </LocaleLink>
            <span aria-hidden="true">/</span>
            <LocaleLink
              href="/plaza"
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              {copy.plaza}
            </LocaleLink>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{post.title}</span>
          </nav>

          {post.status !== "visible" ? (
            <p className="notice notice-danger mt-4">
              {post.status === "hidden" ? copy.hiddenNotice : copy.deletedNotice}
            </p>
          ) : null}
          {published ? (
            <p role="status" className="notice notice-success mt-4">
              {copy.published}
            </p>
          ) : null}
          {reportNotice === "ok" ? (
            <p role="status" className="notice notice-success mt-4">
              {copy.reportOk}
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
              {copy.commentDeleted}
            </p>
          ) : null}

          <article className="mt-5">
            <header className="border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="border-2 border-ink bg-brick px-2.5 py-1 text-xs font-bold text-paper">
                  {copy.badgePlaza}
                </span>
                <span className="border-2 border-ink bg-mustard px-2.5 py-1 font-mono text-[10px] font-bold text-ink">
                  {format(copy.heat, { score: post.hotScore.toFixed(1) })}
                </span>
                <time
                  dateTime={post.createdAt.toISOString()}
                  className="font-mono text-[10px] text-ink-muted"
                >
                  {formatDate(post.createdAt, locale)}
                </time>
              </div>

              <h1 className="mt-4 font-serif text-4xl font-black leading-[1.1] text-ink sm:text-5xl">
                {post.title}
              </h1>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y-2 border-dashed border-ink/30 py-3">
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-ink-muted">
                    {copy.authorStamp}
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
                  <span>{format(copy.views, { count: post.viewCount })}</span>
                  <span>{format(copy.likes, { count: post.likeCount })}</span>
                  <span>
                    {format(copy.favorites, { count: post.favoriteCount })}
                  </span>
                  <span>
                    {format(copy.comments, { count: post.commentCount })}
                  </span>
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
                    loginHref={loginHref}
                  />
                  {user && user.id !== post.author.id ? (
                    <ReportForm
                      targetType="post"
                      targetId={post.id}
                      next={postHref}
                      className="mt-4 rounded-none"
                    />
                  ) : null}
                  {user && user.id === post.author.id ? (
                    <details className="mt-4 border-2 border-dashed border-brick/50 bg-paper/70">
                      <summary className="flex min-h-11 cursor-pointer select-none items-center gap-2 px-3 font-mono text-[11px] font-bold tracking-[0.08em] text-ink-muted marker:text-brick hover:text-brick">
                        {copy.managePost}
                      </summary>
                      <div className="border-t-2 border-dashed border-ink/30 p-3">
                        <p className="text-xs leading-5 text-ink-muted">
                          {copy.deleteNote}
                        </p>
                        <form
                          action={`/api/v1/posts/${post.id}/delete`}
                          method="post"
                          className="mt-3"
                        >
                          <button type="submit" className="btn btn-danger">
                            {copy.deletePost}
                          </button>
                        </form>
                      </div>
                    </details>
                  ) : null}
                  {user && user.id === post.author.id ? (
                    <p className="mt-2 font-mono text-[10px] text-ink-muted">
                      {copy.authorDeleteNote}
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-5 text-xs text-ink-muted">{copy.notPublic}</p>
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
                {copy.commentsTitle}
              </h2>
              <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted">
                {format(copy.commentsCount, { count: post.commentCount })}
              </span>
            </div>
            <p className="mt-2 text-xs text-ink-muted">{copy.commentsNote}</p>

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
                  <span className="field-label">{copy.commentField}</span>
                  <textarea
                    name="content"
                    required
                    rows={3}
                    maxLength={1000}
                    placeholder={copy.commentPlaceholder}
                    className="field leading-7"
                  />
                </label>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-ink-muted">
                    {format(copy.commentAs, { name: user.username })}
                  </span>
                  <button type="submit" className="btn btn-primary">
                    {copy.submitComment}
                  </button>
                </div>
              </form>
            ) : (
              <p className="notice notice-muted mt-4">
                <LocaleLink
                  href={loginHref}
                  className="font-bold text-brick underline decoration-2 underline-offset-4"
                >
                  {copy.login}
                </LocaleLink>
                {copy.loginCommentSuffix}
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
                        {formatDate(comment.createdAt, locale)}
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
                            {copy.deleteComment}
                          </button>
                        </form>
                      ) : (
                        <span />
                      )}
                      {user && user.id !== comment.author.id ? (
                        <ReportForm
                          targetType="post_comment"
                          targetId={comment.id}
                          next={postHref}
                          anchor="comments"
                        />
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 border-2 border-dashed border-ink bg-card/60 p-5 text-sm text-ink-muted">
                {copy.noComments}
              </p>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
