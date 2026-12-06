import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { LocaleLink } from "@/components/locale-link";
import { EmptyState } from "@/components/empty-state";
import { FollowButton } from "@/components/follow-button";
import { ItemCard } from "@/components/item-card";
import { Pagination } from "@/components/pagination";
import { SearchAnalytics } from "@/components/search-analytics";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { YearFilter } from "@/components/year-filter";
import {
  categoryChar,
  categoryDescription,
  categoryLabel,
  CATEGORY_MAP,
  isCategoryKey,
  parseDecade,
  type CategoryKey,
} from "@/lib/categories";
import { getSessionUser } from "@/lib/auth/session";
import { isFollowing } from "@/lib/follows";
import { getLocale } from "@/lib/i18n/server";
import { listItems } from "@/lib/items";
import { parseRegion, REGION_LIST, regionLabel } from "@/lib/regions";
import { buildHref } from "@/lib/url";

type PageProps = {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const COPY = {
  "zh-cn": {
    meta: "{label} · 小时候",
    breadcrumb: "面包屑",
    home: "首页",
    count: "{description}。共 {count} 条已收录内容。",
    regionFilter: "按地区筛选 / REGION",
    clear: "清除筛选",
    regionAria: "按地区筛选",
    allRegions: "全部地区",
    decadeFilter: "按年代筛选 / DECADE",
    emptyTitle: "这个筛选下还没有条目",
    emptyBody: "换一个年代，或者回到全部年代看看。档案还在继续补。",
    emptyAction: "查看全部年代",
    followCategory: "追更「{name}」",
    followingCategory: "已追更「{name}」",
    followDecade: "追更 {name}",
    followingDecade: "已追更 {name}",
    followHint:
      "追更后，新上架的条目会通知你；同一对象每天最多一条，避免刷屏。",
  },
  "zh-tw": {
    meta: "{label} · 小時候",
    breadcrumb: "麵包屑",
    home: "首頁",
    count: "{description}。共 {count} 條已收錄內容。",
    regionFilter: "依地區篩選 / REGION",
    clear: "清除篩選",
    regionAria: "依地區篩選",
    allRegions: "全部地區",
    decadeFilter: "依年代篩選 / DECADE",
    emptyTitle: "這個篩選下還沒有條目",
    emptyBody: "換一個年代，或者回到全部年代看看。檔案還在繼續補。",
    emptyAction: "查看全部年代",
    followCategory: "追更「{name}」",
    followingCategory: "已追更「{name}」",
    followDecade: "追更 {name}",
    followingDecade: "已追更 {name}",
    followHint:
      "追更後，新上架的條目會通知你；同一對象每天最多一條，避免刷屏。",
  },
  en: {
    meta: "{label} · Childhood",
    breadcrumb: "Breadcrumb",
    home: "Home",
    count: "{description}. {count} entries archived.",
    regionFilter: "FILTER BY REGION",
    clear: "Clear filters",
    regionAria: "Filter by region",
    allRegions: "All regions",
    decadeFilter: "FILTER BY DECADE",
    emptyTitle: "No entries under this filter",
    emptyBody:
      "Try another decade, or return to all decades. The archive keeps growing.",
    emptyAction: "View all decades",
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

function readParam(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category } = await params;
  const locale = await getLocale();
  if (!isCategoryKey(category)) return {};
  return {
    title: format(COPY[locale].meta, {
      label: categoryLabel(category, locale),
    }),
    description: categoryDescription(category, locale),
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps) {
  const { category } = await params;
  if (!isCategoryKey(category)) notFound();

  const locale = await getLocale();
  const copy = COPY[locale];
  const search = await searchParams;
  const region = parseRegion(readParam(search.region));
  const decade = parseDecade(readParam(search.decade));
  const pageValue = Number(readParam(search.page) ?? "1");
  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;

  await connection();
  const meta = CATEGORY_MAP[category as CategoryKey];
  const [result, user] = await Promise.all([
    listItems({
      category: category as CategoryKey,
      region,
      decade,
      page,
      pageSize: 12,
      locale,
    }),
    getSessionUser(),
  ]);

  const query = {
    region,
    decade: decade ? String(decade) : undefined,
  };
  const basePath = `/${locale}/category/${category}`;
  const currentParams = new URLSearchParams();
  if (region) currentParams.set("region", region);
  if (decade) currentParams.set("decade", String(decade));
  if (page > 1) currentParams.set("page", String(page));
  const currentSearch = currentParams.toString();
  const currentPath = currentSearch ? `${basePath}?${currentSearch}` : basePath;
  const followLoginHref = `/login?next=${encodeURIComponent(currentPath)}`;
  const [categoryFollowing, decadeFollowing] = user
    ? await Promise.all([
        isFollowing(user.id, "category", category),
        decade
          ? isFollowing(user.id, "decade", String(decade))
          : Promise.resolve(false),
      ])
    : [false, false];

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <SearchAnalytics
          category={category}
          region={region}
          decade={decade}
          resultCount={result.pagination.total}
        />
        <header
          className={`relative overflow-hidden border-b-[3px] border-ink ${meta.soft}`}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-8 select-none font-serif text-[10rem] font-black leading-none text-ink/[0.06] sm:text-[14rem]"
          >
            {categoryChar(category, locale)}
          </span>
          <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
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
              <span className="text-ink">{categoryLabel(category, locale)}</span>
            </nav>

            <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
              <div>
                <span className={`stamp ${meta.tone}`}>CATEGORY</span>
                <h1 className="mt-3 font-serif text-5xl font-black leading-none text-ink sm:text-6xl">
                  {categoryLabel(category, locale)}
                </h1>
                <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">
                  {format(copy.count, {
                    description: categoryDescription(category, locale),
                    count: result.pagination.total,
                  })}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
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
                <p className="mt-2 max-w-2xl font-mono text-[10px] font-bold leading-5 tracking-[0.04em] text-ink-muted">
                  {copy.followHint}
                </p>
              </div>
              <div className="hidden h-24 w-24 rotate-3 items-center justify-center border-[3px] border-ink bg-card shadow-hard sm:flex">
                <span className="font-serif text-5xl font-black text-ink">
                  {categoryChar(category, locale)}
                </span>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-mono text-[11px] font-bold tracking-[0.2em] text-ink-muted">
              {copy.regionFilter}
            </h2>
            {region || decade ? (
              <LocaleLink
                href={basePath}
                className="inline-flex min-h-11 items-center font-mono text-[11px] font-bold text-brick underline decoration-2 underline-offset-4"
              >
                {copy.clear}
              </LocaleLink>
            ) : null}
          </div>

          <div className="mt-3 -mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            <div
              className="flex w-max min-w-full items-center gap-2"
              aria-label={copy.regionAria}
            >
              <LocaleLink
                href={buildHref(basePath, query, {
                  region: undefined,
                  page: undefined,
                })}
                aria-current={!region ? "true" : undefined}
                className={`chip shrink-0 ${!region ? "chip-active" : ""}`}
              >
                {copy.allRegions}
              </LocaleLink>
              {REGION_LIST.map((item) => (
                <LocaleLink
                  key={item.key}
                  href={buildHref(basePath, query, {
                    region: item.key,
                    page: undefined,
                  })}
                  aria-current={region === item.key ? "true" : undefined}
                  className={`chip shrink-0 ${
                    region === item.key ? "chip-active" : ""
                  }`}
                >
                  {regionLabel(item.key, locale)}
                </LocaleLink>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-mono text-[11px] font-bold tracking-[0.2em] text-ink-muted">
              {copy.decadeFilter}
            </h2>
          </div>

          <div className="mt-3">
            <YearFilter
              basePath={basePath}
              query={query}
              selected={decade}
            />
          </div>

          <div className="mt-7">
            {result.items.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {result.items.map((item, index) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    index={(page - 1) * 12 + index}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title={copy.emptyTitle}
                description={copy.emptyBody}
                actionHref={`/category/${category}`}
                actionLabel={copy.emptyAction}
                tone="search"
              />
            )}
          </div>

          <Pagination
            page={result.pagination.page}
            totalPages={result.pagination.totalPages}
            basePath={basePath}
            query={query}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
