import type { Metadata } from "next";
import { LocaleLink } from "@/components/locale-link";
import { PostCard } from "@/components/post-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import { listPosts, listRecommendedPosts } from "@/lib/posts";

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    metaTitle: "怀旧广场 · 小时候",
    metaDescription:
      "把旧日子摊开来说：图文往事、纯文字回忆，以及一群人共同的记得。",
    stamp: "PLAZA / 怀旧广场",
    title: "把旧日子摊开来说",
    intro:
      "可以是一张老照片、一件旧物，也可以只是一段纯文字往事。发出来就公开，让记得的人接着说。",
    publish: "发一条往事 →",
    publishLogin: "登录后发一条往事 →",
    publishNote: "发布即公开 · 管理员事后处置",
    textImage: "图文 / 纯文字",
    maxImages: "最多 9 张图",
    likeTerm: "点赞叫「我也记得」",
    favoriteTerm: "收藏叫「收进旧藏」",
    postDeleted: "帖子已删除，广场列表已同步更新。",
    postMissing: "帖子不存在或已经被删除。",
    tabsAria: "广场内容切换",
    tabRecommend: "推荐",
    tabLatest: "最新",
    tabHot: "最热",
    publishShort: "发一条往事",
    publishLoginShort: "登录后发布",
    recommendedTitle: "最近大家都在看",
    recommendedNote:
      "取近 14 天内按热度公式计算的前 3 条；不足时用全站高热补足。",
    recommendedFallback: "近期 + 全站高热",
    recommendedRecent: "近 14 天高热",
    recommendedEmpty: "最近还没有新帖子。第一条往事，可以从你开始。",
    hotTitle: "最热往事",
    latestTitle: "最新往事",
    hotNote: "按热度公式排序，共 {count} 条公开帖子。",
    latestNote: "按发布时间倒序，共 {count} 条公开帖子。",
    emptyTitle: "广场还是空的",
    emptyNote: "发第一条往事，让旧时光有个落脚的地方。",
    emptyCta: "去发布",
    paginationAria: "帖子分页",
    previous: "← 上一页",
    next: "下一页 →",
    pageOf: "第 {page} / {total} 页",
  },
  "zh-tw": {
    metaTitle: "懷舊廣場 · 小時候",
    metaDescription:
      "把舊日子攤開來說：圖文往事、純文字回憶，以及一群人共同的記得。",
    stamp: "PLAZA / 懷舊廣場",
    title: "把舊日子攤開來說",
    intro:
      "可以是一張老照片、一件舊物，也可以只是一段純文字往事。發出來就公開，讓記得的人接著說。",
    publish: "發一則往事 →",
    publishLogin: "登入後發一則往事 →",
    publishNote: "發布即公開 · 管理員事後處置",
    textImage: "圖文 / 純文字",
    maxImages: "最多 9 張圖",
    likeTerm: "按讚叫「我也記得」",
    favoriteTerm: "收藏叫「收進舊藏」",
    postDeleted: "貼文已刪除，廣場列表已同步更新。",
    postMissing: "貼文不存在或已經被刪除。",
    tabsAria: "廣場內容切換",
    tabRecommend: "推薦",
    tabLatest: "最新",
    tabHot: "最熱",
    publishShort: "發一則往事",
    publishLoginShort: "登入後發布",
    recommendedTitle: "最近大家都在看",
    recommendedNote:
      "取近 14 天內按熱度公式計算的前 3 則；不足時用全站高熱補足。",
    recommendedFallback: "近期 + 全站高熱",
    recommendedRecent: "近 14 天高熱",
    recommendedEmpty: "最近還沒有新貼文。第一則往事，可以從你開始。",
    hotTitle: "最熱往事",
    latestTitle: "最新往事",
    hotNote: "按熱度公式排序，共 {count} 則公開貼文。",
    latestNote: "按發布時間倒序，共 {count} 則公開貼文。",
    emptyTitle: "廣場還是空的",
    emptyNote: "發第一則往事，讓舊時光有個落腳的地方。",
    emptyCta: "去發布",
    paginationAria: "貼文分頁",
    previous: "← 上一頁",
    next: "下一頁 →",
    pageOf: "第 {page} / {total} 頁",
  },
  en: {
    metaTitle: "Nostalgia Plaza · Childhood",
    metaDescription:
      "Spread out the old days: photo stories, text-only memories, and the things a whole generation remembers together.",
    stamp: "PLAZA",
    title: "Spread out the old days",
    intro:
      "It can be an old photo, an everyday object, or just a text-only memory. Once posted, it is public—let the people who remember keep it going.",
    publish: "Post a memory →",
    publishLogin: "Log in to post a memory →",
    publishNote: "Public immediately · Reviewed after the fact",
    textImage: "Photo / text only",
    maxImages: "Up to 9 images",
    likeTerm: "Likes are “I remember”",
    favoriteTerm: "Saves are “Into the old collection”",
    postDeleted: "Post deleted. The plaza list has been updated.",
    postMissing: "That post no longer exists or has been deleted.",
    tabsAria: "Plaza content tabs",
    tabRecommend: "Recommended",
    tabLatest: "Latest",
    tabHot: "Hottest",
    publishShort: "Post a memory",
    publishLoginShort: "Log in to post",
    recommendedTitle: "What everyone is reading",
    recommendedNote:
      "Top 3 from the last 14 days by the heat formula; filled with site-wide hot posts if there are fewer.",
    recommendedFallback: "Recent + site-wide hot",
    recommendedRecent: "Hot in the last 14 days",
    recommendedEmpty: "No new posts lately. The first memory can be yours.",
    hotTitle: "Hottest memories",
    latestTitle: "Latest memories",
    hotNote: "Sorted by the heat formula—{count} public posts in total.",
    latestNote: "Newest first—{count} public posts in total.",
    emptyTitle: "The plaza is still empty",
    emptyNote: "Post the first memory and give the old days somewhere to land.",
    emptyCta: "Go post",
    paginationAria: "Post pagination",
    previous: "← Previous",
    next: "Next →",
    pageOf: "Page {page} / {total}",
  },
} as const;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

type PlazaPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type PlazaView = "recommend" | "latest" | "hot";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: COPY[locale].metaTitle,
    description: COPY[locale].metaDescription,
  };
}

export default async function PlazaPage({ searchParams }: PlazaPageProps) {
  const locale = await getLocale();
  const copy = COPY[locale];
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
  const publishHref = user
    ? "/plaza/new"
    : `/login?next=${encodeURIComponent(`/${locale}/plaza/new`)}`;

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
          <header className="border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div className="max-w-2xl">
                <span className="stamp text-brick">{copy.stamp}</span>
                <h1 className="mt-3 font-serif text-4xl font-black leading-[1.08] text-ink sm:text-6xl">
                  {copy.title}
                </h1>
                <p className="mt-4 text-base leading-7 text-ink-muted">
                  {copy.intro}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <LocaleLink href={publishHref} className="btn btn-primary">
                  {user ? copy.publish : copy.publishLogin}
                </LocaleLink>
                <span className="font-mono text-[10px] font-bold tracking-[0.1em] text-ink-muted">
                  {copy.publishNote}
                </span>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 border-t-2 border-dashed border-ink/30 pt-4 font-mono text-[10px] font-bold tracking-[0.1em] text-ink-muted">
              <span>{copy.textImage}</span>
              <span>·</span>
              <span>{copy.maxImages}</span>
              <span>·</span>
              <span>{copy.likeTerm}</span>
              <span>·</span>
              <span>{copy.favoriteTerm}</span>
            </div>
          </header>

          {postDeleted === "1" ? (
            <p role="status" className="notice notice-success">
              {copy.postDeleted}
            </p>
          ) : null}
          {postDeleted === "missing" ? (
            <p role="alert" className="notice notice-muted">
              {copy.postMissing}
            </p>
          ) : null}

          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <nav
                aria-label={copy.tabsAria}
                className="flex flex-wrap items-center gap-2"
              >
                {(
                  [
                    { value: "recommend", label: copy.tabRecommend },
                    { value: "latest", label: copy.tabLatest },
                    { value: "hot", label: copy.tabHot },
                  ] as const
                ).map((tab) => (
                  <LocaleLink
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
                  </LocaleLink>
                ))}
              </nav>
              <LocaleLink
                href={publishHref}
                className="inline-flex min-h-11 items-center border-2 border-ink bg-brick px-4 text-sm font-bold text-paper transition-colors hover:bg-brick-deep"
              >
                {user ? copy.publishShort : copy.publishLoginShort}
              </LocaleLink>
            </div>

            {view === "recommend" && recommended ? (
              <section aria-labelledby="recommended-title">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
                  <div>
                    <h2
                      id="recommended-title"
                      className="font-serif text-2xl font-black text-ink sm:text-3xl"
                    >
                      {copy.recommendedTitle}
                    </h2>
                    <p className="mt-1 text-xs text-ink-muted">
                      {copy.recommendedNote}
                    </p>
                  </div>
                  <span className="border-2 border-ink bg-mustard px-2 py-0.5 font-mono text-[10px] font-bold">
                    {recommended.isFallback
                      ? copy.recommendedFallback
                      : copy.recommendedRecent}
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
                    {copy.recommendedEmpty}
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
                      {view === "hot" ? copy.hotTitle : copy.latestTitle}
                    </h2>
                    <p className="mt-1 text-xs text-ink-muted">
                      {view === "hot"
                        ? format(copy.hotNote, {
                            count: postData.pagination.total,
                          })
                        : format(copy.latestNote, {
                            count: postData.pagination.total,
                          })}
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
                      {copy.emptyTitle}
                    </p>
                    <p className="mt-2 text-sm text-ink-muted">
                      {copy.emptyNote}
                    </p>
                    <LocaleLink href={publishHref} className="btn btn-primary mt-5">
                      {copy.emptyCta}
                    </LocaleLink>
                  </div>
                )}

                {postData.pagination.totalPages > 1 ? (
                  <nav
                    aria-label={copy.paginationAria}
                    className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/30 pt-4"
                  >
                    {page > 1 ? (
                      <LocaleLink
                        href={`/plaza?view=${view}&page=${page - 1}`}
                        className="btn btn-ghost"
                      >
                        {copy.previous}
                      </LocaleLink>
                    ) : (
                      <span className="btn btn-ghost cursor-not-allowed opacity-40">
                        {copy.previous}
                      </span>
                    )}
                    <span className="font-mono text-[11px] font-bold text-ink-muted">
                      {format(copy.pageOf, {
                        page,
                        total: postData.pagination.totalPages,
                      })}
                    </span>
                    {page < postData.pagination.totalPages ? (
                      <LocaleLink
                        href={`/plaza?view=${view}&page=${page + 1}`}
                        className="btn btn-ink"
                      >
                        {copy.next}
                      </LocaleLink>
                    ) : (
                      <span className="btn btn-ghost cursor-not-allowed opacity-40">
                        {copy.next}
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
