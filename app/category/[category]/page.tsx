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
  const decade = parseDecade(readParam(search.decade));
  const pageValue = Number(readParam(search.page) ?? "1");
  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;

  await connection();
  const meta = CATEGORY_MAP[category as CategoryKey];
  const result = await listItems({
    category: category as CategoryKey,
    decade,
    page,
    pageSize: 12,
  });

  const query = { decade: decade ? String(decade) : undefined };

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <nav aria-label="面包屑" className="text-sm text-ink-muted">
            <Link href="/" className="hover:text-brick">
              首页
            </Link>
            <span className="mx-2">/</span>
            <span>{meta.label}</span>
          </nav>

          <header className="mt-5">
            <p className="text-xs tracking-[0.3em] text-brick">CATEGORY</p>
            <h1 className="mt-3 font-serif text-3xl text-ink sm:text-4xl">
              {meta.label}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">
              {meta.description}。共 {result.pagination.total} 条已收录内容。
            </p>
          </header>

          <div className="mt-7">
            <YearFilter
              basePath={`/category/${category}`}
              query={query}
              selected={decade}
            />
          </div>

          <div className="mt-8">
            {result.items.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {result.items.map((item) => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="这个筛选下还没有条目"
                description="换一个年代或分类看看，演示数据可用 pnpm db:seed:demo 写入。"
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
