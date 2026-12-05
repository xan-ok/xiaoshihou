import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSessionUser } from "@/lib/auth/session";
import { CATEGORY_MAP } from "@/lib/categories";
import { listComments } from "@/lib/comments";
import { getItemDetail, incrementItemView } from "@/lib/items";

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

  if (item.status === "published" && user?.role !== "admin") {
    await incrementItemView(item.id);
  }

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

  const category = CATEGORY_MAP[item.category];
  const yearLabel =
    item.yearStart === item.yearEnd
      ? `${item.yearStart}`
      : `${item.yearStart}–${item.yearEnd}`;

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <nav aria-label="面包屑" className="text-sm text-ink-muted">
            <Link href="/" className="hover:text-brick">
              首页
            </Link>
            <span className="mx-2">/</span>
            <Link
              href={`/category/${item.category}`}
              className="hover:text-brick"
            >
              {category.label}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-ink">{item.title}</span>
          </nav>

          <article className="mt-6">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-line bg-[linear-gradient(135deg,#f7ebdd,#efe3d6)]">
                {item.coverImageUrl ? (
                  <Image
                    src={item.coverImageUrl}
                    alt={item.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="font-serif text-7xl text-brick/70"
                  >
                    {category.char}
                  </span>
                )}
              </div>

              <header>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/category/${item.category}`}
                    className="inline-flex min-h-8 items-center rounded-full bg-brick px-3 text-xs text-white"
                  >
                    {category.label}
                  </Link>
                  <span className="inline-flex min-h-8 items-center rounded-full border border-line bg-card px-3 font-mono text-xs text-ink-muted">
                    {yearLabel}
                  </span>
                </div>

                <h1 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
                  {item.title}
                </h1>

                {item.summary ? (
                  <p className="mt-4 text-base leading-7 text-ink-muted">
                    {item.summary}
                  </p>
                ) : null}

                {item.aliases.length > 0 ? (
                  <p className="mt-4 text-sm leading-6 text-ink-muted">
                    <span className="text-ink">又名：</span>
                    {item.aliases.join("、")}
                  </p>
                ) : null}

                {item.tags.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <li key={tag}>
                        <Link
                          href={`/search?q=${encodeURIComponent(tag)}`}
                          className="inline-flex min-h-8 items-center rounded-full border border-line px-3 text-xs text-ink-muted transition-colors hover:border-brick hover:text-brick"
                        >
                          {tag}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </header>
            </div>

            {item.images.length > 0 ? (
              <section aria-labelledby="gallery-title" className="mt-8">
                <h2
                  id="gallery-title"
                  className="font-serif text-xl text-ink sm:text-2xl"
                >
                  更多图片
                </h2>
                <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {item.images.map((image, index) => (
                    <li
                      key={image.id}
                      className="relative aspect-square overflow-hidden rounded-xl border border-line bg-card"
                    >
                      <a
                        href={image.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`查看附属图 ${index + 1}`}
                        className="block h-full w-full"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={image.url}
                          alt={`${item.title} 附属图 ${index + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section aria-labelledby="intro-title" className="mt-10">
              <h2
                id="intro-title"
                className="font-serif text-2xl text-ink sm:text-3xl"
              >
                主介绍
              </h2>
              <p className="mt-2 text-xs text-ink-muted">
                主介绍由条目创建者或管理员维护，保持稳定。
              </p>
              <div className="mt-4 whitespace-pre-line rounded-2xl border border-line bg-card p-5 text-base leading-8 text-ink sm:p-7">
                {item.content || "这个条目还没有主介绍。"}
              </div>
            </section>

            <section
              id="supplements"
              aria-labelledby="supplements-title"
              className="mt-10 scroll-mt-6"
            >
              <h2
                id="supplements-title"
                className="font-serif text-2xl text-ink sm:text-3xl"
              >
                补充时间线
              </h2>
              <p className="mt-2 text-xs text-ink-muted">
                网友补充会按时间记录在这里，只能追加，不能覆盖主介绍。
              </p>

              {error ? (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-brick/30 bg-brick/5 px-3 py-2 text-sm text-brick"
                >
                  {error}
                </p>
              ) : null}

              {supplementNotice === "pending" ? (
                <p
                  role="status"
                  className="mt-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
                >
                  补充已提交，管理员审核通过后会公开展示。
                </p>
              ) : null}

              {user ? (
                <form
                  action={`/api/v1/items/${item.id}/supplements`}
                  method="post"
                  encType="multipart/form-data"
                  className="mt-4 rounded-xl border border-line bg-card p-4"
                >
                  <label className="block text-sm text-ink">
                    <span className="mb-1.5 block text-ink-muted">
                      补充这段记忆
                    </span>
                    <textarea
                      name="content"
                      required
                      rows={3}
                      maxLength={1000}
                      placeholder="可以补充使用经历、别称、年代细节……"
                      className="w-full rounded-lg border border-line bg-paper px-3 py-2.5 leading-7 text-ink placeholder:text-ink-muted/70 focus:border-brick"
                    />
                  </label>
                  <label className="mt-3 block text-sm text-ink">
                    <span className="mb-1.5 block text-ink-muted">
                      图片（可选，最多 6 张，jpg/png/webp，单张 ≤5MB）
                    </span>
                    <input
                      name="images"
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="block min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-sm text-ink file:mr-3 file:rounded-md file:border-0 file:bg-brick file:px-3 file:py-2 file:text-sm file:text-white"
                    />
                  </label>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-ink-muted">
                      以 {user.username} 的身份提交，最多 1000 字，审核通过后公开。
                    </span>
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brick px-5 text-sm font-medium text-white transition-colors hover:bg-brick-deep"
                    >
                      提交补充
                    </button>
                  </div>
                </form>
              ) : (
                <p className="mt-4 rounded-xl border border-line bg-card p-4 text-sm text-ink-muted">
                  <Link
                    href={`/login?next=/item/${item.id}`}
                    className="text-brick hover:underline"
                  >
                    登录
                  </Link>
                  {" "}后可以补充这段记忆。
                </p>
              )}

              {item.supplements.length > 0 ? (
                <ol className="mt-5 space-y-5 border-l border-line pl-5">
                  {item.supplements.map((supplement) => (
                    <li key={supplement.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[25px] top-2 h-2.5 w-2.5 rounded-full bg-brick"
                      />
                      <div className="rounded-xl border border-line bg-card p-4">
                        <p className="text-sm leading-6 text-ink">
                          {supplement.content}
                        </p>
                        {supplement.images.length > 0 ? (
                          <ul className="mt-3 grid grid-cols-3 gap-2">
                            {supplement.images.map((image, index) => (
                              <li
                                key={image.id}
                                className="relative aspect-square overflow-hidden rounded-lg border border-line"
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
                        <p className="mt-2 text-xs text-ink-muted">
                          {supplement.username} ·{" "}
                          {formatDate(supplement.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-line bg-card/60 p-5 text-sm text-ink-muted">
                  还没有网友补充。
                </p>
              )}
            </section>

            <section
              id="comments"
              aria-labelledby="comments-title"
              className="mt-10 scroll-mt-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="comments-title"
                  className="font-serif text-2xl text-ink sm:text-3xl"
                >
                  讨论区
                </h2>
                <span className="text-xs text-ink-muted">
                  共 {commentData.total} 条评论
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                一级评论，按时间倒序展示；不做楼中楼、点赞、@ 或举报。
              </p>

              {commentError ? (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-brick/30 bg-brick/5 px-3 py-2 text-sm text-brick"
                >
                  {commentError}
                </p>
              ) : null}

              {commentNotice === "deleted" ? (
                <p
                  role="status"
                  className="mt-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
                >
                  评论已删除。
                </p>
              ) : null}

              {user ? (
                <form
                  action={`/api/v1/items/${item.id}/comments`}
                  method="post"
                  encType="multipart/form-data"
                  className="mt-4 rounded-xl border border-line bg-card p-4"
                >
                  <label className="block text-sm text-ink">
                    <span className="mb-1.5 block text-ink-muted">
                      说点什么
                    </span>
                    <textarea
                      name="content"
                      rows={3}
                      maxLength={2000}
                      placeholder="可以写文字，也可以只发图片……"
                      className="w-full rounded-lg border border-line bg-paper px-3 py-2.5 leading-7 text-ink placeholder:text-ink-muted/70 focus:border-brick"
                    />
                  </label>
                  <label className="mt-3 block text-sm text-ink">
                    <span className="mb-1.5 block text-ink-muted">
                      图片（可选，最多 9 张，jpg/png/webp，单张 ≤5MB）
                    </span>
                    <input
                      name="images"
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="block min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-sm text-ink file:mr-3 file:rounded-md file:border-0 file:bg-brick file:px-3 file:py-2 file:text-sm file:text-white"
                    />
                  </label>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-ink-muted">
                      以 {user.username} 的身份发布。
                    </span>
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brick px-5 text-sm font-medium text-white transition-colors hover:bg-brick-deep"
                    >
                      发表评论
                    </button>
                  </div>
                </form>
              ) : (
                <p className="mt-4 rounded-xl border border-line bg-card p-4 text-sm text-ink-muted">
                  <Link
                    href={`/login?next=/item/${item.id}`}
                    className="text-brick hover:underline"
                  >
                    登录
                  </Link>
                  {" "}后可以发表评论。
                </p>
              )}

              {commentData.comments.length > 0 ? (
                <ol className="mt-5 space-y-4">
                  {commentData.comments.map((comment) => (
                    <li
                      key={comment.id}
                      className="rounded-xl border border-line bg-card p-4"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-ink-muted">
                        <span className="font-medium text-ink">
                          {comment.username}
                        </span>
                        <span className="flex items-center gap-3">
                          <time dateTime={comment.createdAt.toISOString()}>
                            {formatDate(comment.createdAt)}
                          </time>
                          {user &&
                          (user.id === comment.userId ||
                            user.role === "admin") ? (
                            <form
                              action={`/api/v1/comments/${comment.id}/delete`}
                              method="post"
                            >
                              <button
                                type="submit"
                                className="min-h-8 text-xs text-ink-muted underline-offset-2 hover:text-brick hover:underline"
                              >
                                删除
                              </button>
                            </form>
                          ) : null}
                        </span>
                      </div>
                      {comment.content ? (
                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink">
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
                          {comment.images.map((image, index) => (
                            <li
                              key={image.id}
                              className="relative aspect-square overflow-hidden rounded-lg border border-line"
                            >
                              <a
                                href={image.url}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`查看评论图片 ${index + 1}`}
                                className="block h-full w-full"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={image.url}
                                  alt={`评论图片 ${index + 1}`}
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-line bg-card/60 p-5 text-sm text-ink-muted">
                  还没有评论，来留下第一条记忆吧。
                </p>
              )}

              {commentData.totalPages > 1 ? (
                <nav
                  aria-label="评论分页"
                  className="mt-4 flex items-center justify-between text-sm"
                >
                  {commentData.page > 1 ? (
                    <Link
                      href={`/item/${item.id}?commentPage=${
                        commentData.page - 1
                      }#comments`}
                      className="inline-flex min-h-11 items-center text-brick hover:underline"
                    >
                      上一页
                    </Link>
                  ) : (
                    <span />
                  )}
                  <span className="text-ink-muted">
                    第 {commentData.page} / {commentData.totalPages} 页
                  </span>
                  {commentData.page < commentData.totalPages ? (
                    <Link
                      href={`/item/${item.id}?commentPage=${
                        commentData.page + 1
                      }#comments`}
                      className="inline-flex min-h-11 items-center text-brick hover:underline"
                    >
                      下一页
                    </Link>
                  ) : (
                    <span />
                  )}
                </nav>
              ) : null}
            </section>

            <p className="mt-10 rounded-xl border border-line bg-card/60 p-4 text-sm leading-6 text-ink-muted">
              补充需管理员审核通过后公开；评论作者可以删除自己的评论。点赞、回复、@
              与举报暂不提供。
            </p>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
