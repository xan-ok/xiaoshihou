import type { Metadata } from "next";
import { connection } from "next/server";
import { EmptyState } from "@/components/empty-state";
import { ItemCard } from "@/components/item-card";
import { Pagination } from "@/components/pagination";
import { SearchForm } from "@/components/search-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  isCategoryKey,
  parseDecade,
  type CategoryKey,
} from "@/lib/categories";
import { listItems } from "@/lib/items";

export const metadata: Metadata = {
  title: "搜索 · 小时候",
  description: "按名称、别名、分类或年代搜索老物件。",
};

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
  const search = await searchParams;
  const keyword = (readParam(search.q) ?? "").trim().slice(0, 60);
  const categoryParam = readParam(search.category);
  const category =
    categoryParam && isCategoryKey(categoryParam)
      ? (categoryParam as CategoryKey)
      : undefined;
  const decade = parseDecade(readParam(search.decade));
  const pageValue = Number(readParam(search.page) ?? "1");
  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;

  const hasQuery = Boolean(keyword || category || decade);
  const query = {
    q: keyword || undefined,
    category,
    decade: decade ? String(decade) : undefined,
  };

  await connection();
  const result = hasQuery
    ? await listItems({
        keyword,
        category,
        decade,
        page,
        pageSize: 12,
      })
    : null;

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <header>
            <p className="text-xs tracking-[0.3em] text-brick">SEARCH</p>
            <h1 className="mt-3 font-serif text-3xl text-ink sm:text-4xl">
              搜索老物件
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">
              输入物品名称或别名，也可以按分类和年代缩小范围。
            </p>
          </header>

          <div className="mt-7">
            <SearchForm
              keyword={keyword}
              category={category}
              decade={decade}
            />
          </div>

          {result ? (
            <section className="mt-8" aria-live="polite">
              <p className="text-sm text-ink-muted">
                共找到 {result.pagination.total} 条结果
                {keyword ? `，关键词「${keyword}」` : ""}
              </p>
              {result.items.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {result.items.map((item) => (
                    <ItemCard key={item.id} item={item} />
                  ))}
                </div>
              ) : (
                <div className="mt-4">
                  <EmptyState
                    title="没有找到匹配的条目"
                    description="试试更短的关键词或旧称呼，也可以切换分类与年代。"
                  />
                </div>
              )}
              <Pagination
                page={result.pagination.page}
                totalPages={result.pagination.totalPages}
                basePath="/search"
                query={query}
              />
            </section>
          ) : (
            <div className="mt-8">
              <EmptyState
                title="输入关键词开始搜索"
                description="例如「搪瓷缸」「红白机」「冰棍」，也可以只选分类或年代。"
              />
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
