import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { EmptyState } from "@/components/empty-state";
import { ItemCard } from "@/components/item-card";
import { Pagination } from "@/components/pagination";
import { SearchForm } from "@/components/search-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  CATEGORY_LIST,
  isCategoryKey,
  parseDecade,
  type CategoryKey,
} from "@/lib/categories";
import { listItems } from "@/lib/items";
import { parseRegion } from "@/lib/regions";

export const metadata: Metadata = {
  title: "搜索 · 小时候",
  description: "按名称、别名、分类或年代搜索老物件。",
};

type SearchPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const SUGGESTIONS = ["搪瓷缸", "拍洋画", "麦乳精", "黑猫警长"];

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
  const result = hasQuery
    ? await listItems({
        keyword,
        category,
        region,
        decade,
        page,
        pageSize: 12,
      })
    : null;

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <header className="on-dark border-b-[3px] border-ink bg-ink text-paper ink-texture">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
            <p className="eyebrow text-mustard">SEARCH THE ARCHIVE</p>
            <h1 className="mt-3 font-serif text-4xl font-black sm:text-5xl">
              翻箱倒柜找一找
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-paper/65 sm:text-base">
              输入物品名称、旧称呼或地区，也可以只挑一个分类、地区和年代。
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
            <section className="mt-8" aria-live="polite">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-3">
                <h2 className="font-serif text-2xl font-black text-ink">
                  搜索结果
                </h2>
                <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted">
                  {result.pagination.total} 条命中
                  {keyword ? ` / 「${keyword}」` : ""}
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
                    title="没有找到匹配的条目"
                    description="试试更短的关键词、旧称呼或地区名，也可以切换分类与年代。"
                    actionHref="/search"
                    actionLabel="清空条件重新找"
                    tone="search"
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
            <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1.15fr]">
              <div className="border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-6">
                <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-ink-muted">
                  QUICK START
                </p>
                <h2 className="mt-2 font-serif text-2xl font-black text-ink">
                  从哪找起？
                </h2>
                <p className="mt-2 text-sm leading-6 text-ink-muted">
                  直接点一个分类，或者试试这些常被想起的名字。
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {CATEGORY_LIST.map((item) => (
                    <Link
                      key={item.key}
                      href={`/category/${item.key}`}
                      className={`chip border-2 ${item.soft}`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>

                <div className="mt-5 border-t-2 border-dashed border-ink/30 pt-4">
                  <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-ink-muted">
                    试试搜
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SUGGESTIONS.map((word) => (
                      <Link
                        key={word}
                        href={`/search?q=${encodeURIComponent(word)}`}
                        className="inline-flex min-h-11 items-center border-b-2 border-ink px-1 text-sm font-bold text-ink transition-colors hover:border-brick hover:text-brick"
                      >
                        {word}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <EmptyState
                title="输入关键词开始搜索"
                description="例如「搪瓷缸」「红白机」「冰棍」；只选分类、地区或年代也能直接翻。"
                actionHref="/#categories"
                actionLabel="先去逛分类"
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
