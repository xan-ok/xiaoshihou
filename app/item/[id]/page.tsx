import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import { FavoriteButton } from "@/components/favorite-button";
import { ItemMedia } from "@/components/item-media";
import { RatingStars } from "@/components/rating-stars";
import { ReportForm } from "@/components/report-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { UserChip } from "@/components/user-badges";
import { getSessionUser } from "@/lib/auth/session";
import { CATEGORY_MAP } from "@/lib/categories";
import { listComments } from "@/lib/comments";
import { REGION_MAP } from "@/lib/regions";
import { isItemFavorited } from "@/lib/favorites";
import { getItemDetail, incrementItemView } from "@/lib/items";
import { getApprovedCounts } from "@/lib/public-users";
import { getItemRatingSummary, getUserRating } from "@/lib/ratings";
import { displayUsername } from "@/lib/user-display";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ItemPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
  }).format(date);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) return {};

  const item = await getItemDetail(id);
  if (!item) return {};

  const user = await getSessionUser();
  if (item.status !== "published" && user?.role !== "admin") return {};
  if (item.submitterBanned && user?.role !== "admin") return {};

  return {
    title: `${item.title} · 小时候`,
    description:
      item.summary ??
      item.content.replace(/\s+/g, " ").slice(0, 120) ??
      "小时候怀旧条目",
  };
}

export default async function ItemPage({
  params,
  searchParams,
}: ItemPageProps) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();

  await connection();
  const search = await searchParams;
  const pageParam = Array.isArray(search.commentPage)
    ? search.commentPage[0]
    : search.commentPage;
  const requestPage = Number(pageParam);
  const commentPage =
    Number.isFinite(requestPage) && requestPage > 0
      ? Math.floor(requestPage)
      : 1;

  const [item, user, commentData] = await Promise.all([
    getItemDetail(id),
    getSessionUser(),
    listComments(id, commentPage),
  ]);
  if (!item) notFound();
  if (item.mergedIntoId) permanentRedirect(`/item/${item.mergedIntoId}`);
  if (item.status !== "published" && user?.role !== "admin") notFound();
  if (item.submitterBanned && user?.role !== "admin") notFound();

  if (item.status === "published" && user?.role !== "admin") {
    await incrementItemView(item.id);
  }

  const contributorIds = [
    item.submitter?.id,
    ...item.supplements.map((supplement) => supplement.userId),
  ].filter((value): value is string => Boolean(value));

  const [ratingSummary, userRating, favorited, approvedCounts] =
    await Promise.all([
      getItemRatingSummary(item.id),
      user ? getUserRating(item.id, user.id) : Promise.resolve(null),
      user ? isItemFavorited(item.id, user.id) : Promise.resolve(false),
      getApprovedCounts(contributorIds),
    ]);

  const error = Array.isArray(search.error) ? search.error[0] : search.error;
  const commentError = Array.isArray(search.commentError)
    ? search.commentError[0]
    : search.commentError;
  const supplementNotice = Array.isArray(search.supplementNotice)
    ? search.supplementNotice[0]
    : search.supplementNotice;
  const commentNotice = Array.isArray(search.commentNotice)
    ? search.commentNotice[0]
    : search.commentNotice;
  const reportNotice = Array.isArray(search.report)
    ? search.report[0]
    : search.report;
  const reportError = Array.isArray(search.reportError)
    ? search.reportError[0]
    : search.reportError;

  const category = CATEGORY_MAP[item.category];
  const yearLabel =
    item.yearStart === item.yearEnd
      ? `${item.yearStart}`
      : `${item.yearStart}–${item.yearEnd}`;

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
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
              href={`/category/${item.category}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              {category.label}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{item.title}</span>
          </nav>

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

          <article className="mt-4">
            <ItemMedia
              title={item.title}
              categoryChar={category.char}
              coverUrl={item.coverImageUrl}
              coverIsAiGenerated={item.coverIsAiGenerated}
              images={item.images}
              yearLabel={yearLabel}
            >
              <header className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/category/${item.category}`}
                    className={`inline-flex min-h-11 items-center border-2 border-ink px-3 text-xs font-bold ${category.tone}`}
                  >
                    {category.label}
                  </Link>
                  <Link
                    href={`/search?region=${item.region}`}
                    className="inline-flex min-h-11 items-center border-2 border-ink bg-card px-3 text-xs font-bold text-ink-muted transition-colors hover:bg-mustard hover:text-ink"
                  >
                    {REGION_MAP[item.region].label}
                  </Link>
                  <span className="inline-flex min-h-11 items-center border-2 border-ink bg-card px-3 font-mono text-xs font-bold text-ink-muted">
                    {yearLabel}
                  </span>
                  {item.status !== "published" ? (
                    <span className="inline-flex min-h-11 items-center border-2 border-brick bg-brick px-3 text-xs font-bold text-paper">
                      未上架预览
                    </span>
                  ) : null}
                </div>
                {item.status === "pending" ? (
                  <p className="mt-2 font-mono text-[10px] font-bold tracking-[0.08em] text-brick">
                    当前为管理员预览，待审核通过后才会公开。
                  </p>
                ) : null}

                <h1 className="mt-4 font-serif text-4xl font-black leading-[1.08] text-ink sm:text-5xl">
                  {item.title}
                </h1>

                {item.summary ? (
                  <p className="mt-4 text-base leading-7 text-ink-muted">
                    {item.summary}
                  </p>
                ) : null}

                {item.aliases.length > 0 ? (
                  <p className="mt-4 border-l-[3px] border-mustard pl-3 text-sm leading-6 text-ink-muted">
                    <span className="font-bold text-ink">又名：</span>
                    {item.aliases.join("、")}
                  </p>
                ) : null}

                {item.tags.length > 0 ? (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <li key={tag}>
                        <Link
                          href={`/search?q=${encodeURIComponent(tag)}`}
                          className="inline-flex min-h-11 items-center border-2 border-ink bg-card px-3 text-xs font-bold text-ink-muted transition-colors hover:bg-mustard hover:text-ink"
                        >
                          #{tag}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {item.submitter ? (
                  <div className="mt-5 border-y-2 border-dashed border-ink/30 py-3">
                    <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-ink-muted">
                      投稿人 / CONTRIBUTOR
                    </p>
                    <div className="mt-2">
                      <UserChip
                        username={item.submitter.username}
                        avatarUrl={item.submitter.avatarUrl}
                        birthday={item.submitter.birthday}
                        approvedCount={
                          approvedCounts.get(item.submitter.id) ?? 0
                        }
                        deleted={Boolean(item.submitter.deletedAt)}
                      />
                    </div>
                  </div>
                ) : null}

                {item.status === "published" ? (
                  <>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <FavoriteButton
                        itemId={item.id}
                        initialFavorited={favorited}
                        isLoggedIn={Boolean(user)}
                        loginHref={`/login?next=/item/${item.id}`}
                      />
                      <span className="font-mono text-[10px] tracking-[0.1em] text-ink-muted">
                        收进旧藏 · 随时回看
                      </span>
                    </div>

                    <RatingStars
                      itemId={item.id}
                      initialAverage={ratingSummary.average}
                      initialCount={ratingSummary.count}
                      initialUserScore={userRating}
                      isLoggedIn={Boolean(user)}
                      loginHref={`/login?next=/item/${item.id}`}
                    />
                    {user && user.id !== item.submitter?.id ? (
                      <ReportForm
                        targetType="item"
                        targetId={item.id}
                        next={`/item/${item.id}`}
                        className="mt-5"
                      />
                    ) : null}
                  </>
                ) : (
                  <p className="notice notice-muted mt-5">
                    待审核条目通过后开放收藏与评分。
                  </p>
                )}
              </header>
            </ItemMedia>

            <section aria-labelledby="intro-title" className="mt-10">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
                <h2
                  id="intro-title"
                  className="font-serif text-2xl font-black text-ink sm:text-3xl"
                >
                  主介绍
                </h2>
                <span className="stamp text-ink-muted">LOCKED / 稳定内容</span>
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                主介绍由条目创建者或管理员维护，保持稳定。
              </p>
              <div className="mt-4 border-[2.5px] border-ink bg-card p-5 text-base leading-8 text-ink shadow-hard-sm sm:p-7">
                <div className="mb-4 h-1.5 w-16 bg-mustard" aria-hidden="true" />
                <div className="whitespace-pre-line">
                  {item.content || "这个条目还没有主介绍。"}
                </div>
              </div>
            </section>

            <section
              id="supplements"
              aria-labelledby="supplements-title"
              className="mt-12 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
                <h2
                  id="supplements-title"
                  className="font-serif text-2xl font-black text-ink sm:text-3xl"
                >
                  补充时间线
                </h2>
                <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-ink-muted">
                  {item.supplements.length} 条已公开
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                网友补充按时间记录在这里，只能追加，不能覆盖主介绍；通过审核后公开。
              </p>

              {error ? (
                <p role="alert" className="notice notice-danger mt-4">
                  {error}
                </p>
              ) : null}

              {supplementNotice === "pending" ? (
                <p role="status" className="notice notice-success mt-4">
                  补充已提交，管理员审核通过后会公开展示。
                </p>
              ) : null}

              {user ? (
                <form
                  action={`/api/v1/items/${item.id}/supplements`}
                  method="post"
                  encType="multipart/form-data"
                  className="mt-4 border-[2.5px] border-ink bg-card p-4 shadow-hard-sm sm:p-5"
                >
                  <label className="block">
                    <span className="field-label">补充这段记忆</span>
                    <textarea
                      name="content"
                      required
                      rows={3}
                      maxLength={1000}
                      placeholder="可以补充使用经历、别称、年代细节……"
                      className="field leading-7"
                    />
                  </label>
                  <label className="mt-3 block">
                    <span className="field-label">
                      图片（可选，最多 6 张，jpg/png/webp，单张 ≤5MB）
                    </span>
                    <input
                      name="images"
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="field-file"
                    />
                  </label>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-ink-muted">
                      以 {user.username} 的身份提交，最多 1000 字，审核通过后公开。
                    </span>
                    <button type="submit" className="btn btn-primary">
                      提交补充
                    </button>
                  </div>
                </form>
              ) : (
                <p className="notice notice-muted mt-4">
                  <Link
                    href={`/login?next=/item/${item.id}`}
                    className="font-bold text-brick underline decoration-2 underline-offset-4"
                  >
                    登录
                  </Link>{" "}
                  后可以补充这段记忆。
                </p>
              )}

              {item.supplements.length > 0 ? (
                <ol className="mt-6 space-y-4 border-l-[3px] border-ink pl-5">
                  {item.supplements.map((supplement) => (
                    <li key={supplement.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[27px] top-4 h-3.5 w-3.5 border-2 border-ink bg-mustard"
                      />
                      <div className="border-2 border-ink bg-card p-4 shadow-hard-sm">
                        <p className="whitespace-pre-line text-sm leading-6 text-ink">
                          {supplement.content}
                        </p>
                        {supplement.images.length > 0 ? (
                          <ul className="mt-3 grid grid-cols-3 gap-2">
                            {supplement.images.map((image, index) => (
                              <li
                                key={image.id}
                                className="relative aspect-square overflow-hidden border-2 border-ink"
                              >
                                <a
                                  href={image.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label={`查看补充图片 ${index + 1}`}
                                  className="block h-full w-full"
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={image.url}
                                    alt={`补充图片 ${index + 1}`}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                  />
                                </a>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        <div className="mt-3 flex flex-wrap items-end justify-between gap-2 border-t border-ink/20 pt-3">
                          <UserChip
                            username={supplement.username}
                            avatarUrl={supplement.avatarUrl}
                            birthday={supplement.birthday}
                            approvedCount={
                              approvedCounts.get(supplement.userId) ?? 0
                            }
                            compact
                            deleted={Boolean(supplement.deletedAt)}
                          />
                          <time
                            dateTime={supplement.createdAt.toISOString()}
                            className="font-mono text-[10px] font-bold tracking-[0.1em] text-ink-muted"
                          >
                            {formatDate(supplement.createdAt)}
                          </time>
                        </div>
                      </div>
                      {user && user.id !== supplement.userId ? (
                        <ReportForm
                          targetType="supplement"
                          targetId={supplement.id}
                          next={`/item/${item.id}`}
                          anchor="supplements"
                          className="mt-2"
                        />
                      ) : null}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 border-2 border-dashed border-ink bg-card/60 p-5 text-sm text-ink-muted">
                  还没有网友补充。第一个留下记忆的人，可以是你。
                </p>
              )}
            </section>

            <section
              id="comments"
              aria-labelledby="comments-title"
              className="mt-12 scroll-mt-24"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-3">
                <h2
                  id="comments-title"
                  className="font-serif text-2xl font-black text-ink sm:text-3xl"
                >
                  讨论区 · 大家的回忆
                </h2>
                <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted">
                  {commentData.total} 条评论
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                一级评论，按时间倒序；不做楼中楼、点赞或 @。
              </p>

              {commentError ? (
                <p role="alert" className="notice notice-danger mt-4">
                  {commentError}
                </p>
              ) : null}

              {commentNotice === "deleted" ? (
                <p role="status" className="notice notice-success mt-4">
                  评论已删除。
                </p>
              ) : null}

              {user ? (
                <form
                  action={`/api/v1/items/${item.id}/comments`}
                  method="post"
                  encType="multipart/form-data"
                  className="mt-4 border-[2.5px] border-ink bg-card p-4 shadow-hard-sm sm:p-5"
                >
                  <label className="block">
                    <span className="field-label">说点什么</span>
                    <textarea
                      name="content"
                      rows={3}
                      maxLength={2000}
                      placeholder="可以写文字，也可以只发图片……"
                      className="field leading-7"
                    />
                  </label>
                  <label className="mt-3 block">
                    <span className="field-label">
                      图片（可选，最多 9 张，jpg/png/webp，单张 ≤5MB）
                    </span>
                    <input
                      name="images"
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="field-file"
                    />
                  </label>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-ink-muted">
                      以 {user.username} 的身份发布。
                    </span>
                    <button type="submit" className="btn btn-primary">
                      发表评论
                    </button>
                  </div>
                </form>
              ) : (
                <p className="notice notice-muted mt-4">
                  <Link
                    href={`/login?next=/item/${item.id}`}
                    className="font-bold text-brick underline decoration-2 underline-offset-4"
                  >
                    登录
                  </Link>{" "}
                  后可以发表评论。
                </p>
              )}

              {commentData.comments.length > 0 ? (
                <ol className="mt-6 space-y-4">
                  {commentData.comments.map((comment, index) => (
                    <li
                      key={comment.id}
                      className="border-2 border-ink bg-card p-4 shadow-hard-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/20 pb-2">
                        <span className="flex items-center gap-2 text-sm">
                          <span
                            className="flex h-7 w-7 items-center justify-center border-2 border-ink bg-mustard font-mono text-[10px] font-black text-ink"
                            aria-hidden="true"
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="font-bold text-ink">
                            {displayUsername(comment.username, comment.deletedAt)}
                          </span>
                        </span>
                        <span className="flex items-center gap-3 font-mono text-[10px] text-ink-muted">
                          <time dateTime={comment.createdAt.toISOString()}>
                            {formatDate(comment.createdAt)}
                          </time>
                          {user && user.id === comment.userId ? (
                            <form
                              action={`/api/v1/comments/${comment.id}/delete`}
                              method="post"
                            >
                              <button
                                type="submit"
                                className="inline-flex min-h-11 items-center border-b border-transparent px-1 text-[11px] font-bold text-ink-muted transition-colors hover:border-brick hover:text-brick"
                              >
                                删除
                              </button>
                            </form>
                          ) : null}
                        </span>
                      </div>
                      {comment.content ? (
                        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-ink">
                          {comment.content}
                        </p>
                      ) : null}
                      {comment.images.length > 0 ? (
                        <ul
                          className={`mt-3 grid gap-2 ${
                            comment.images.length === 1
                              ? "max-w-xs grid-cols-1"
                              : "grid-cols-3"
                          }`}
                        >
                          {comment.images.map((image, imageIndex) => (
                            <li
                              key={image.id}
                              className="relative aspect-square overflow-hidden border-2 border-ink"
                            >
                              <a
                                href={image.url}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`查看评论图片 ${imageIndex + 1}`}
                                className="block h-full w-full"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={image.url}
                                  alt={`评论图片 ${imageIndex + 1}`}
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {user && user.id !== comment.userId ? (
                        <ReportForm
                          targetType="item_comment"
                          targetId={comment.id}
                          next={`/item/${item.id}?commentPage=${commentData.page}`}
                          anchor="comments"
                          className="mt-3"
                        />
                      ) : null}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 border-2 border-dashed border-ink bg-card/60 p-5 text-sm text-ink-muted">
                  还没有评论，来留下第一条记忆吧。
                </p>
              )}

              {commentData.totalPages > 1 ? (
                <nav
                  aria-label="评论分页"
                  className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/30 pt-4 text-sm"
                >
                  {commentData.page > 1 ? (
                    <Link
                      href={`/item/${item.id}?commentPage=${
                        commentData.page - 1
                      }#comments`}
                      className="btn btn-ghost"
                    >
                      ← 上一页
                    </Link>
                  ) : (
                    <span
                      aria-disabled="true"
                      className="btn btn-ghost cursor-not-allowed opacity-40"
                    >
                      ← 上一页
                    </span>
                  )}
                  <span className="font-mono text-[11px] font-bold text-ink-muted">
                    第 {commentData.page} / {commentData.totalPages} 页
                  </span>
                  {commentData.page < commentData.totalPages ? (
                    <Link
                      href={`/item/${item.id}?commentPage=${
                        commentData.page + 1
                      }#comments`}
                      className="btn btn-ink"
                    >
                      下一页 →
                    </Link>
                  ) : (
                    <span
                      aria-disabled="true"
                      className="btn btn-ghost cursor-not-allowed opacity-40"
                    >
                      下一页 →
                    </span>
                  )}
                </nav>
              ) : null}
            </section>

            <p className="mt-10 border-2 border-dashed border-ink/40 bg-card/60 p-4 text-xs leading-6 text-ink-muted">
              补充需管理员审核通过后公开；评论作者可以删除自己的评论。
              登录后可举报帖子、评论、补充与用户。
            </p>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
