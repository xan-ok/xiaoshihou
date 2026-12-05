import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { EmptyState } from "@/components/empty-state";
import { ItemCard } from "@/components/item-card";
import { Pagination } from "@/components/pagination";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { YearFilter } from "@/components/year-filter";
import {
  CATEGORY_MAP,
  isCategoryKey,
  parseDecade,
  type CategoryKey,
} from "@/lib/categories";
import { listItems } from "@/lib/items";
import { parseRegion, REGION_LIST } from "@/lib/regions";
import { buildHref } from "@/lib/url";

type PageProps = {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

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
  if (!isCategoryKey(category)) return {};
  const meta = CATEGORY_MAP[category];
  return {
    title: `${meta.label} · 小时候`,
    description: meta.description,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps) {
  const { category } = await params;
  if (!isCategoryKey(category)) notFound();

  const search = await searchParams;
  const region = parseRegion(readParam(search.region));
  const decade = parseDecade(readParam(search.decade));
  const pageValue = Number(readParam(search.page) ?? "1");
  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;

  await connection();
  const meta = CATEGORY_MAP[category as CategoryKey];
  const result = await listItems({
    category: category as CategoryKey,
    region,
    decade,
    page,
    pageSize: 12,
  });

  const query = {
    region,
    decade: decade ? String(decade) : undefined,
  };
  const basePath = `/category/${category}`;

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <header
          className={`relative overflow-hidden border-b-[3px] border-ink ${meta.soft}`}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-8 select-none font-serif text-[10rem] font-black leading-none text-ink/[0.06] sm:text-[14rem]"
          >
            {meta.char}
          </span>
          <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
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
              <span className="text-ink">{meta.label}</span>
            </nav>

            <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
              <div>
                <span className={`stamp ${meta.tone}`}>CATEGORY</span>
                <h1 className="mt-3 font-serif text-5xl font-black leading-none text-ink sm:text-6xl">
                  {meta.label}
                </h1>
                <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">
                  {meta.description}。共 {result.pagination.total} 条已收录内容。
                </p>
              </div>
              <div className="hidden h-24 w-24 rotate-3 items-center justify-center border-[3px] border-ink bg-card shadow-hard sm:flex">
                <span className="font-serif text-5xl font-black text-ink">
                  {meta.char}
                </span>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-mono text-[11px] font-bold tracking-[0.2em] text-ink-muted">
              按地区筛选 / REGION
            </h2>
            {region || decade ? (
              <Link
                href={basePath}
                className="inline-flex min-h-11 items-center font-mono text-[11px] font-bold text-brick underline decoration-2 underline-offset-4"
              >
                清除筛选
              </Link>
            ) : null}
          </div>

          <div className="mt-3 -mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            <div
              className="flex w-max min-w-full items-center gap-2"
              aria-label="按地区筛选"
            >
              <Link
                href={buildHref(basePath, query, {
                  region: undefined,
                  page: undefined,
                })}
                aria-current={!region ? "true" : undefined}
                className={`chip shrink-0 ${!region ? "chip-active" : ""}`}
              >
                全部地区
              </Link>
              {REGION_LIST.map((item) => (
                <Link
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
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-mono text-[11px] font-bold tracking-[0.2em] text-ink-muted">
              按年代筛选 / DECADE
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
                title="这个筛选下还没有条目"
                description="换一个年代，或者回到全部年代看看。档案还在继续补。"
                actionHref={`/category/${category}`}
                actionLabel="查看全部年代"
                tone="search"
              />
            )}
          </div>

          <Pagination
            page={result.pagination.page}
            totalPages={result.pagination.totalPages}
            basePath={`/category/${category}`}
            query={query}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
