import type { Metadata } from "next";
import { connection } from "next/server";
import { LocaleLink } from "@/components/locale-link";
import { EmptyState } from "@/components/empty-state";
import { FollowButton } from "@/components/follow-button";
import { ItemCard } from "@/components/item-card";
import { Pagination } from "@/components/pagination";
import { SearchAnalytics } from "@/components/search-analytics";
import { SearchForm } from "@/components/search-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  CATEGORY_LIST,
  categoryLabel,
  isCategoryKey,
  parseDecade,
  type CategoryKey,
} from "@/lib/categories";
import { getSessionUser } from "@/lib/auth/session";
import { isFollowing } from "@/lib/follows";
import { getLocale } from "@/lib/i18n/server";
import { listItems } from "@/lib/items";
import { parseRegion } from "@/lib/regions";

const COPY = {
  "zh-cn": {
    metaTitle: "搜索 · 小时候",
    metaDescription: "按名称、别名、分类或年代搜索老物件。",
    eyebrow: "SEARCH THE ARCHIVE",
    title: "翻箱倒柜找一找",
    intro:
      "输入物品名称、旧称呼或地区，也可以只挑一个分类、地区和年代。",
    results: "搜索结果",
    hits: "{count} 条命中",
    keyword: " / 「{keyword}」",
    emptyTitle: "没有找到匹配的条目",
    emptyBody: "试试更短的关键词、旧称呼或地区名，也可以切换分类与年代。",
    emptyAction: "清空条件重新找",
    quickStart: "QUICK START",
    where: "从哪找起？",
    whereBody: "直接点一个分类，或者试试这些常被想起的名字。",
    trySearch: "试试搜",
    startTitle: "输入关键词开始搜索",
    startBody:
      "例如「搪瓷缸」「红白机」「冰棍」；只选分类、地区或年代也能直接翻。",
    startAction: "先去逛分类",
    suggestions: ["搪瓷缸", "拍洋画", "麦乳精", "黑猫警长"],
    followCategory: "追更「{name}」",
    followingCategory: "已追更「{name}」",
    followDecade: "追更 {name}",
    followingDecade: "已追更 {name}",
    followHint:
      "追更后，新上架的条目会通知你；同一对象每天最多一条，避免刷屏。",
  },
  "zh-tw": {
    metaTitle: "搜尋 · 小時候",
    metaDescription: "依名稱、別名、分類或年代搜尋老物件。",
    eyebrow: "SEARCH THE ARCHIVE",
    title: "翻箱倒櫃找一找",
    intro:
      "輸入物品名稱、舊稱呼或地區，也可以只挑一個分類、地區和年代。",
    results: "搜尋結果",
    hits: "{count} 條命中",
    keyword: " / 「{keyword}」",
    emptyTitle: "沒有找到符合的條目",
    emptyBody: "試試更短的關鍵字、舊稱呼或地區名，也可以切換分類與年代。",
    emptyAction: "清空條件重新找",
    quickStart: "QUICK START",
    where: "從哪找起？",
    whereBody: "直接點一個分類，或者試試這些常被想起的名字。",
    trySearch: "試試搜",
    startTitle: "輸入關鍵字開始搜尋",
    startBody:
      "例如「搪瓷缸」「紅白機」「冰棍」；只選分類、地區或年代也能直接翻。",
    startAction: "先去逛分類",
    suggestions: ["搪瓷缸", "拍洋畫", "麥乳精", "黑貓警長"],
    followCategory: "追更「{name}」",
    followingCategory: "已追更「{name}」",
    followDecade: "追更 {name}",
    followingDecade: "已追更 {name}",
    followHint:
      "追更後，新上架的條目會通知你；同一對象每天最多一條，避免刷屏。",
  },
  en: {
    metaTitle: "Search · Childhood",
    metaDescription:
      "Search old objects by name, alias, category, or decade.",
    eyebrow: "SEARCH THE ARCHIVE",
    title: "Dig through the archive",
    intro:
      "Type an object name, an old nickname, or a region—or pick only a category, region, and decade.",
    results: "Search results",
    hits: "{count} matches",
    keyword: " / “{keyword}”",
    emptyTitle: "No matching entries",
    emptyBody:
      "Try a shorter keyword, an old nickname, or a region name—or switch category and decade.",
    emptyAction: "Clear filters and search again",
    quickStart: "QUICK START",
    where: "Where to start?",
    whereBody: "Pick a category, or try one of these often-remembered names.",
    trySearch: "Try searching",
    startTitle: "Enter a keyword to start",
    startBody:
      "For example “enamel mug”, “console”, or “popsicle”. You can also browse by category, region, or decade only.",
    startAction: "Browse categories first",
    suggestions: ["Enamel mug", "Paper cards", "Malted milk", "Black Cat Detective"],
    followCategory: "Follow “{name}”",
    followingCategory: "Following “{name}”",
    followDecade: "Follow {name}",
    followingDecade: "Following {name}",
    followHint:
      "You will be notified when new entries are published; at most one notification per object per day.",
  },
} as const;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: COPY[locale].metaTitle,
    description: COPY[locale].metaDescription,
  };
}

type SearchPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const locale = await getLocale();
  const copy = COPY[locale];
  const search = await searchParams;
  const keyword = (readParam(search.q) ?? "").trim().slice(0, 60);
  const categoryParam = readParam(search.category);
  const category =
    categoryParam && isCategoryKey(categoryParam)
      ? (categoryParam as CategoryKey)
      : undefined;
  const region = parseRegion(readParam(search.region));
  const decade = parseDecade(readParam(search.decade));
  const pageValue = Number(readParam(search.page) ?? "1");
  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;

  const hasQuery = Boolean(keyword || category || region || decade);
  const query = {
    q: keyword || undefined,
    category,
    region,
    decade: decade ? String(decade) : undefined,
  };

  await connection();
  const [user, result] = await Promise.all([
    getSessionUser(),
    hasQuery
      ? listItems({
          keyword,
          category,
          region,
          decade,
          page,
          pageSize: 12,
          locale,
        })
      : Promise.resolve(null),
  ]);

  const currentParams = new URLSearchParams();
  if (keyword) currentParams.set("q", keyword);
  if (category) currentParams.set("category", category);
  if (region) currentParams.set("region", region);
  if (decade) currentParams.set("decade", String(decade));
  if (page > 1) currentParams.set("page", String(page));
  const currentSearch = currentParams.toString();
  const currentPath = `/${locale}/search${
    currentSearch ? `?${currentSearch}` : ""
  }`;
  const followLoginHref = `/login?next=${encodeURIComponent(currentPath)}`;
  const [categoryFollowing, decadeFollowing] = user
    ? await Promise.all([
        category
          ? isFollowing(user.id, "category", category)
          : Promise.resolve(false),
        decade
          ? isFollowing(user.id, "decade", String(decade))
          : Promise.resolve(false),
      ])
    : [false, false];

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <header className="on-dark border-b-[3px] border-ink bg-ink text-paper ink-texture">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
            <p className="eyebrow text-mustard">{copy.eyebrow}</p>
            <h1 className="mt-3 font-serif text-4xl font-black sm:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-paper/65 sm:text-base">
              {copy.intro}
            </p>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <SearchForm
            keyword={keyword}
            category={category}
            region={region}
            decade={decade}
          />

          {result ? (
            <SearchAnalytics
              query={keyword || undefined}
              category={category}
              region={region}
              decade={decade}
              resultCount={result.pagination.total}
            />
          ) : null}

          {category || decade ? (
            <div className="mt-5 border-[2.5px] border-ink bg-card p-4 shadow-hard-sm">
              <div className="flex flex-wrap items-center gap-3">
                {category ? (
                  <FollowButton
                    targetType="category"
                    targetKey={category}
                    initialFollowing={categoryFollowing}
                    isLoggedIn={Boolean(user)}
                    loginHref={followLoginHref}
                    label={format(copy.followCategory, {
                      name: categoryLabel(category, locale),
                    })}
                    followingLabel={format(copy.followingCategory, {
                      name: categoryLabel(category, locale),
                    })}
                  />
                ) : null}
                {decade ? (
                  <FollowButton
                    targetType="decade"
                    targetKey={String(decade)}
                    initialFollowing={decadeFollowing}
                    isLoggedIn={Boolean(user)}
                    loginHref={followLoginHref}
                    label={format(copy.followDecade, { name: `${decade}s` })}
                    followingLabel={format(copy.followingDecade, {
                      name: `${decade}s`,
                    })}
                  />
                ) : null}
              </div>
              <p className="mt-2 font-mono text-[10px] font-bold leading-5 tracking-[0.04em] text-ink-muted">
                {copy.followHint}
              </p>
            </div>
          ) : null}

          {result ? (
            <section className="mt-8" aria-live="polite">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-3">
                <h2 className="font-serif text-2xl font-black text-ink">
                  {copy.results}
                </h2>
                <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted">
                  {format(copy.hits, { count: result.pagination.total })}
                  {keyword ? format(copy.keyword, { keyword }) : ""}
                </p>
              </div>

              {result.items.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {result.items.map((item, index) => (
                    <ItemCard
                      key={item.id}
                      item={item}
                      index={(page - 1) * 12 + index}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-5">
                  <EmptyState
                    title={copy.emptyTitle}
                    description={copy.emptyBody}
                    actionHref="/search"
                    actionLabel={copy.emptyAction}
                    tone="search"
                  />
                </div>
              )}

              <Pagination
                page={result.pagination.page}
                totalPages={result.pagination.totalPages}
                basePath={`/${locale}/search`}
                query={query}
              />
            </section>
          ) : (
            <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1.15fr]">
              <div className="border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-6">
                <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-ink-muted">
                  {copy.quickStart}
                </p>
                <h2 className="mt-2 font-serif text-2xl font-black text-ink">
                  {copy.where}
                </h2>
                <p className="mt-2 text-sm leading-6 text-ink-muted">
                  {copy.whereBody}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {CATEGORY_LIST.map((item) => (
                    <LocaleLink
                      key={item.key}
                      href={`/category/${item.key}`}
                      className={`chip border-2 ${item.soft}`}
                    >
                      {categoryLabel(item.key, locale)}
                    </LocaleLink>
                  ))}
                </div>

                <div className="mt-5 border-t-2 border-dashed border-ink/30 pt-4">
                  <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-ink-muted">
                    {copy.trySearch}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {copy.suggestions.map((word) => (
                      <LocaleLink
                        key={word}
                        href={`/search?q=${encodeURIComponent(word)}`}
                        className="inline-flex min-h-11 items-center border-b-2 border-ink px-1 text-sm font-bold text-ink transition-colors hover:border-brick hover:text-brick"
                      >
                        {word}
                      </LocaleLink>
                    ))}
                  </div>
                </div>
              </div>

              <EmptyState
                title={copy.startTitle}
                description={copy.startBody}
                actionHref="/#categories"
                actionLabel={copy.startAction}
                tone="search"
              />
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
