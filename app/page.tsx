import Link from "next/link";
import { connection } from "next/server";
import { EmptyState } from "@/components/empty-state";
import { ItemCard } from "@/components/item-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATEGORY_LIST } from "@/lib/categories";
import { listItems } from "@/lib/items";

const eras = [
  "1900s",
  "1910s",
  "1920s",
  "1930s",
  "1940s",
  "1950s",
  "1960s",
  "1970s",
  "1980s",
  "1990s",
  "2000s",
];

const browseWays = [
  {
    title: "按分类逛",
    body: "用的、玩的、吃的、看的听的，四个抽屉固定分类。",
  },
  {
    title: "按年代找",
    body: "从 1900s 到 2000s，按十年区间筛选老物件。",
  },
  {
    title: "按名字搜",
    body: "支持物品名称与别名搜索，旧称呼也能找到。",
  },
];

export default async function Home() {
  await connection();
  const latest = await listItems({ page: 1, pageSize: 8, sort: "latest" });

  return (
    <>
      <SiteHeader />

      <main id="main" className="flex-1">
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-6 sm:pt-16">
          <p className="text-xs tracking-[0.3em] text-brick">
            MEMORY ARCHIVE
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight text-ink sm:text-5xl md:text-6xl">
            把旧时光，<br className="sm:hidden" />一件件留下来
          </h1>
          <p className="mt-5 max-w-2xl text-pretty text-base leading-7 text-ink-muted sm:text-lg">
            记录有年代感的老物件、玩过的游戏、吃过的零食和听过的声音。浏览免登录，投稿与补充将在后续版本开放。
          </p>
          <div className="mt-8 flex flex-wrap gap-2" aria-label="年代范围">
            {eras.map((era) => (
              <span
                key={era}
                className="rounded-full border border-line bg-card px-3 py-1 font-mono text-xs text-ink-muted"
              >
                {era}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm text-ink-muted">
            主叙事为 80、90 后童年，覆盖 1900–2005。
          </p>
        </section>

        <section
          id="categories"
          aria-labelledby="categories-title"
          className="mx-auto max-w-6xl px-4 pb-14 sm:px-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              id="categories-title"
              className="font-serif text-2xl text-ink sm:text-3xl"
            >
              四个抽屉
            </h2>
            <p className="text-sm text-ink-muted">固定分类，标签横向关联</p>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_LIST.map((category) => (
              <Link
                key={category.key}
                href={`/category/${category.key}`}
                className="group rounded-2xl border border-line bg-card p-6 transition-transform duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-paper font-serif text-2xl text-brick ring-1 ring-line"
                  aria-hidden="true"
                >
                  {category.char}
                </div>
                <h3 className="mt-5 font-serif text-xl text-ink transition-colors group-hover:text-brick">
                  {category.label}
                </h3>
                <p className="mt-2 text-sm leading-6 text-ink-muted">
                  {category.description}
                </p>
                <span className="mt-4 inline-flex min-h-6 items-center text-xs text-brick">
                  进入分类
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="border-y border-line bg-card/60">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
            {browseWays.map((item) => (
              <div key={item.title}>
                <h2 className="font-serif text-lg text-ink">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-ink-muted">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="latest-title"
          className="mx-auto max-w-6xl px-4 py-14 sm:px-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              id="latest-title"
              className="font-serif text-2xl text-ink sm:text-3xl"
            >
              最近收录
            </h2>
            <Link
              href="/search"
              className="inline-flex min-h-11 items-center text-sm text-brick hover:underline"
            >
              搜索全部条目
            </Link>
          </div>

          {latest.items.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {latest.items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <EmptyState
                title="还没有条目"
                description="执行 pnpm db:seed 与 pnpm db:seed:demo 后可浏览演示数据。M5 会替换为正式种子内容。"
              />
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
