import type { Metadata } from "next";
import Link from "next/link";
import { PostCard } from "@/components/post-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSessionUser } from "@/lib/auth/session";
import { listPosts, listRecommendedPosts } from "@/lib/posts";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "怀旧广场 · 小时候",
  description: "把旧日子摊开来说：图文往事、纯文字回忆，以及一群人共同的记得。",
};

type PlazaPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

type PlazaView = "recommend" | "latest" | "hot";

export default async function PlazaPage({ searchParams }: PlazaPageProps) {
  const search = await searchParams;
  const rawView = readParam(search.view);
  const view: PlazaView =
    rawView === "latest" || rawView === "hot" ? rawView : "recommend";
  const requestPage = Number(readParam(search.page));
  const page =
    Number.isFinite(requestPage) && requestPage > 0
      ? Math.floor(requestPage)
      : 1;

  const user = await getSessionUser();
  const postDeleted = readParam(search.postDeleted);
  const recommended =
    view === "recommend" ? await listRecommendedPosts() : null;
  const postData =
    view === "recommend"
      ? null
      : await listPosts({ sort: view, page, pageSize: 12 });

  const viewHref = (value: PlazaView) => `/plaza?view=${value}`;
  const publishHref = user ? "/plaza/new" : "/login?next=/plaza/new";

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
          <header className="border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div className="max-w-2xl">
                <span className="stamp text-brick">PLAZA / 怀旧广场</span>
                <h1 className="mt-3 font-serif text-4xl font-black leading-[1.08] text-ink sm:text-6xl">
                  把旧日子摊开来说
                </h1>
                <p className="mt-4 text-base leading-7 text-ink-muted">
                  可以是一张老照片、一件旧物，也可以只是一段纯文字往事。发出来就公开，让记得的人接着说。
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Link href={publishHref} className="btn btn-primary">
                  {user ? "发一条往事 →" : "登录后发一条往事 →"}
                </Link>
                <span className="font-mono text-[10px] font-bold tracking-[0.1em] text-ink-muted">
                  发布即公开 · 管理员事后处置
                </span>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 border-t-2 border-dashed border-ink/30 pt-4 font-mono text-[10px] font-bold tracking-[0.1em] text-ink-muted">
              <span>图文 / 纯文字</span>
              <span>·</span>
              <span>最多 9 张图</span>
              <span>·</span>
              <span>点赞叫「我也记得」</span>
              <span>·</span>
              <span>收藏叫「收进旧藏」</span>
            </div>
          </header>

          {postDeleted === "1" ? (
            <p role="status" className="notice notice-success">
              帖子已删除，广场列表已同步更新。
            </p>
          ) : null}
          {postDeleted === "missing" ? (
            <p role="alert" className="notice notice-muted">
              帖子不存在或已经被删除。
            </p>
          ) : null}

          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <nav
                aria-label="广场内容切换"
                className="flex flex-wrap items-center gap-2"
              >
                {(
                  [
                    { value: "recommend", label: "推荐" },
                    { value: "latest", label: "最新" },
                    { value: "hot", label: "最热" },
                  ] as const
                ).map((tab) => (
                  <Link
                    key={tab.value}
                    href={viewHref(tab.value)}
                    aria-current={view === tab.value ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center border-2 border-ink px-4 text-sm font-bold transition-colors ${
                      view === tab.value
                        ? "bg-ink text-paper"
                        : "bg-card text-ink hover:bg-mustard"
                    }`}
                  >
                    {tab.label}
                  </Link>
                ))}
              </nav>
              <Link
                href={publishHref}
                className="inline-flex min-h-11 items-center border-2 border-ink bg-brick px-4 text-sm font-bold text-paper transition-colors hover:bg-brick-deep"
              >
                {user ? "发一条往事" : "登录后发布"}
              </Link>
            </div>

            {view === "recommend" && recommended ? (
              <section aria-labelledby="recommended-title">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
                  <div>
                    <h2
                      id="recommended-title"
                      className="font-serif text-2xl font-black text-ink sm:text-3xl"
                    >
                      最近大家都在看
                    </h2>
                    <p className="mt-1 text-xs text-ink-muted">
                      取近 14 天内按热度公式计算的前 3 条；不足时用全站高热补足。
                    </p>
                  </div>
                  <span className="border-2 border-ink bg-mustard px-2 py-0.5 font-mono text-[10px] font-bold">
                    {recommended.isFallback ? "近期 + 全站高热" : "近 14 天高热"}
                  </span>
                </div>
                {recommended.posts.length > 0 ? (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {recommended.posts.map((post, index) => (
                      <PostCard key={post.id} post={post} index={index} />
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 border-2 border-dashed border-ink bg-card/60 p-6 text-sm text-ink-muted">
                    最近还没有新帖子。第一条往事，可以从你开始。
                  </p>
                )}
              </section>
            ) : null}

            {view !== "recommend" && postData ? (
              <section aria-labelledby="post-list-title">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
                  <div>
                    <h2
                      id="post-list-title"
                      className="font-serif text-2xl font-black text-ink sm:text-3xl"
                    >
                      {view === "hot" ? "最热往事" : "最新往事"}
                    </h2>
                    <p className="mt-1 text-xs text-ink-muted">
                      {view === "hot"
                        ? `按热度公式排序，共 ${postData.pagination.total} 条公开帖子。`
                        : `按发布时间倒序，共 ${postData.pagination.total} 条公开帖子。`}
                    </p>
                  </div>
                </div>

                {postData.posts.length > 0 ? (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {postData.posts.map((post, index) => (
                      <PostCard key={post.id} post={post} index={index} />
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 border-[2.5px] border-dashed border-ink bg-card/60 p-8 text-center">
                    <p className="font-serif text-xl font-black text-ink">
                      广场还是空的
                    </p>
                    <p className="mt-2 text-sm text-ink-muted">
                      发第一条往事，让旧时光有个落脚的地方。
                    </p>
                    <Link href={publishHref} className="btn btn-primary mt-5">
                      去发布
                    </Link>
                  </div>
                )}

                {postData.pagination.totalPages > 1 ? (
                  <nav
                    aria-label="帖子分页"
                    className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/30 pt-4"
                  >
                    {page > 1 ? (
                      <Link
                        href={`/plaza?view=${view}&page=${page - 1}`}
                        className="btn btn-ghost"
                      >
                        ← 上一页
                      </Link>
                    ) : (
                      <span className="btn btn-ghost cursor-not-allowed opacity-40">
                        ← 上一页
                      </span>
                    )}
                    <span className="font-mono text-[11px] font-bold text-ink-muted">
                      第 {page} / {postData.pagination.totalPages} 页
                    </span>
                    {page < postData.pagination.totalPages ? (
                      <Link
                        href={`/plaza?view=${view}&page=${page + 1}`}
                        className="btn btn-ink"
                      >
                        下一页 →
                      </Link>
                    ) : (
                      <span className="btn btn-ghost cursor-not-allowed opacity-40">
                        下一页 →
                      </span>
                    )}
                  </nav>
                ) : null}
              </section>
            ) : null}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
