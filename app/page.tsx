import Link from "next/link";
import { connection } from "next/server";
import { EmptyState } from "@/components/empty-state";
import { ItemCard } from "@/components/item-card";
import { SearchForm } from "@/components/search-form";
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
    body: "用的、玩的、吃的、看的听的，四个抽屉固定分类，不绕弯。",
  },
  {
    title: "按年代找",
    body: "从 1900s 到 2000s，按十年区间筛出属于你的那一段。",
  },
  {
    title: "按名字搜",
    body: "支持物品名称与旧称呼，别名也能把你带回现场。",
  },
];

export default async function Home() {
  await connection();
  const latest = await listItems({ page: 1, pageSize: 8, sort: "latest" });

  return (
    <>
      <SiteHeader />

      <main id="main" className="flex-1">
        <section
          aria-label="搜索条目"
          className="on-dark border-b-[3px] border-ink bg-ink text-paper ink-texture"
        >
          <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
            <SearchForm variant="hero" />
          </div>
        </section>

        <section className="relative overflow-hidden border-b-[3px] border-ink">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 top-10 hidden select-none font-serif text-[13rem] font-black leading-none text-ink/[0.045] lg:block"
          >
            1980
          </span>

          <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14">
            <div className="flex flex-wrap items-center gap-3">
              <span className="stamp text-brick">1900—2005</span>
              <span className="font-mono text-[10px] font-bold tracking-[0.24em] text-ink-muted">
                MEMORY ARCHIVE / 记忆档案
              </span>
              <span className="hidden h-px flex-1 bg-ink/25 sm:block" />
              <span className="border-2 border-ink bg-card px-2 py-1 font-mono text-[10px] font-bold">
                已收录 {latest.pagination.total} 件
              </span>
            </div>

            <h1 className="mt-6 max-w-3xl font-serif text-[2.75rem] font-black leading-[1.03] tracking-tight text-ink sm:text-6xl lg:text-7xl">
              把旧时光，
              <br />
              <span className="relative inline-block">
                <span className="relative z-10">一件件留下来</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-1 z-0 h-4 -rotate-1 bg-mustard/80 sm:bottom-2 sm:h-6"
                />
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-ink-muted sm:text-lg">
              记录有年代感的老物件、玩过的游戏、吃过的零食和听过的声音。
              浏览免登录，投稿与补充一起把这份档案续下去。
            </p>

            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link href="#categories" className="btn btn-primary">
                打开四个抽屉
              </Link>
              <Link href="#latest" className="btn btn-ghost">
                看看最近入库
              </Link>
            </div>

            <div className="mt-10 border-t-2 border-dashed border-ink/35 pt-4">
              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-ink-muted">
                年代刻度 / PICK A DECADE
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                {eras.map((era) => (
                  <span
                    key={era}
                    className="font-mono text-xs font-bold tracking-tight text-ink-muted"
                  >
                    {era}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-sm text-ink-muted">
                主叙事为 80、90 后童年，向上覆盖到 1900 年。
              </p>
            </div>
          </div>
        </section>

        <section
          id="categories"
          aria-labelledby="categories-title"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-brick">FOUR DRAWERS</p>
              <h2
                id="categories-title"
                className="mt-2 font-serif text-3xl font-black text-ink sm:text-4xl"
              >
                四个抽屉，随便拉开一个
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-ink-muted">
              固定分类，不嵌套；标签负责把不同抽屉里的记忆串起来。
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_LIST.map((category, index) => (
              <Link
                key={category.key}
                href={`/category/${category.key}`}
                className="group relative flex min-h-[230px] flex-col justify-between overflow-hidden border-[2.5px] border-ink bg-card p-5 shadow-hard transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-hard-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex h-14 w-14 items-center justify-center border-2 border-ink font-serif text-2xl font-black shadow-hard-sm ${category.tone}`}
                    aria-hidden="true"
                  >
                    {category.char}
                  </span>
                  <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
                    0{index + 1}
                  </span>
                </div>

                <div className="relative z-10">
                  <h3 className="font-serif text-3xl font-black text-ink transition-colors group-hover:text-brick">
                    {category.label}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-ink-muted">
                    {category.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.16em] text-brick">
                    拉开抽屉
                    <span
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </span>
                </div>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-8 -right-3 select-none font-serif text-[7.5rem] font-black leading-none text-ink/[0.05] transition-transform duration-300 group-hover:-rotate-6"
                >
                  {category.char}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="border-y-[3px] border-ink bg-card/70">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6 sm:py-12">
            {browseWays.map((item, index) => (
              <div
                key={item.title}
                className="border-t-2 border-ink pt-4 sm:border-l-2 sm:border-t-0 sm:pl-5 sm:pt-0"
              >
                <span className="font-mono text-xs font-bold text-brick">
                  0{index + 1}
                </span>
                <h2 className="mt-1.5 font-serif text-xl font-black text-ink">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-ink-muted">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="latest"
          aria-labelledby="latest-title"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-brick">JUST ADDED</p>
              <h2
                id="latest-title"
                className="mt-2 font-serif text-3xl font-black text-ink sm:text-4xl"
              >
                最近入库
              </h2>
            </div>
            <Link
              href="/search"
              className="inline-flex min-h-11 items-center gap-2 border-b-2 border-ink text-sm font-bold text-ink transition-colors hover:border-brick hover:text-brick"
            >
              翻找全部条目 →
            </Link>
          </div>

          {latest.items.length > 0 ? (
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {latest.items.map((item, index) => (
                <ItemCard key={item.id} item={item} index={index} />
              ))}
            </div>
          ) : (
            <div className="mt-7">
              <EmptyState
                title="档案柜还是空的"
                description="执行 pnpm db:seed 与 pnpm db:seed:content 后即可浏览正式条目。"
              />
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
