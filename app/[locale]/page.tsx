import { LocaleLink } from "@/components/locale-link";
import { EmptyState } from "@/components/empty-state";
import { ItemCard } from "@/components/item-card";
import { NostalgiaMarquee } from "@/components/nostalgia-marquee";
import { SearchForm } from "@/components/search-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  CATEGORY_LIST,
  categoryChar,
  categoryDescription,
  categoryLabel,
} from "@/lib/categories";
import { getLocale } from "@/lib/i18n/server";
import { listItems, listTopRatedItems } from "@/lib/items";

const COPY = {
  "zh-cn": {
    searchAria: "搜索条目",
    archive: "MEMORY ARCHIVE / 记忆档案",
    total: "已收录 {count} 件",
    hero1: "把旧时光，",
    hero2: "一件件留下来",
    intro:
      "记录有年代感的老物件、玩过的游戏、吃过的零食和听过的声音。浏览免登录，投稿与补充一起把这份档案续下去。",
    openDrawers: "打开四个抽屉",
    latest: "看看最近入库",
    marqueeEyebrow: "MOST REMEMBERED / 怀旧指数",
    marqueeTitle: "大家记得最牢的",
    eraShort: "主叙事 80、90 后童年 · 向上覆盖到 1900 年",
    drawerEyebrow: "FOUR DRAWERS",
    drawerTitle: "四个抽屉，随便拉开一个",
    drawerNote: "固定分类，不嵌套；标签负责把不同抽屉里的记忆串起来。",
    openDrawer: "拉开抽屉",
    browseWays: [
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
    ],
    latestEyebrow: "JUST ADDED",
    latestTitle: "最近入库",
    browseAll: "翻找全部条目 →",
    emptyTitle: "档案柜还是空的",
    emptyBody: "执行 pnpm db:seed 与 pnpm db:seed:content 后即可浏览正式条目。",
  },
  "zh-tw": {
    searchAria: "搜尋條目",
    archive: "MEMORY ARCHIVE / 記憶檔案",
    total: "已收錄 {count} 件",
    hero1: "把舊時光，",
    hero2: "一件件留下來",
    intro:
      "記錄有年代感的老物件、玩過的遊戲、吃過的零食和聽過的聲音。瀏覽免登入，投稿與補充一起把這份檔案續下去。",
    openDrawers: "打開四個抽屜",
    latest: "看看最近入庫",
    marqueeEyebrow: "MOST REMEMBERED / 懷舊指數",
    marqueeTitle: "大家記得最牢的",
    eraShort: "主敘事為 80、90 後童年 · 向上覆蓋到 1900 年",
    drawerEyebrow: "FOUR DRAWERS",
    drawerTitle: "四個抽屜，隨便拉開一個",
    drawerNote: "固定分類，不嵌套；標籤負責把不同抽屜裡的記憶串起來。",
    openDrawer: "拉開抽屜",
    browseWays: [
      {
        title: "依分類逛",
        body: "用的、玩的、吃的、看的聽的，四個抽屜固定分類，不繞彎。",
      },
      {
        title: "依年代找",
        body: "從 1900s 到 2000s，依十年區間篩出屬於你的那一段。",
      },
      {
        title: "依名字搜",
        body: "支援物品名稱與舊稱呼，別名也能把你帶回現場。",
      },
    ],
    latestEyebrow: "JUST ADDED",
    latestTitle: "最近入庫",
    browseAll: "翻找全部條目 →",
    emptyTitle: "檔案櫃還是空的",
    emptyBody: "執行 pnpm db:seed 與 pnpm db:seed:content 後即可瀏覽正式條目。",
  },
  en: {
    searchAria: "Search entries",
    archive: "MEMORY ARCHIVE",
    total: "{count} objects archived",
    hero1: "Keep old times,",
    hero2: "one object at a time",
    intro:
      "Vintage objects, games we played, snacks we ate, and sounds we heard. Browse without an account; submissions and supplements keep this archive going.",
    openDrawers: "Open the four drawers",
    latest: "See what just arrived",
    marqueeEyebrow: "MOST REMEMBERED / NOSTALGIA INDEX",
    marqueeTitle: "The ones everyone remembers",
    eraShort:
      "Core story: 1980s–1990s childhood, reaching back to 1900.",
    drawerEyebrow: "FOUR DRAWERS",
    drawerTitle: "Four drawers. Pull one open.",
    drawerNote:
      "Fixed categories, no nesting; tags connect memories across drawers.",
    openDrawer: "Open drawer",
    browseWays: [
      {
        title: "Browse by category",
        body: "Everyday, play, snacks, watch and listen—four fixed drawers, no detours.",
      },
      {
        title: "Find by decade",
        body: "From the 1900s to the 2000s, filter the decade that belongs to you.",
      },
      {
        title: "Search by name",
        body: "Search object names and old nicknames; aliases bring you back.",
      },
    ],
    latestEyebrow: "JUST ADDED",
    latestTitle: "Recently archived",
    browseAll: "Browse all entries →",
    emptyTitle: "The archive cabinet is empty",
    emptyBody:
      "Run pnpm db:seed and pnpm db:seed:content to browse the official entries.",
  },
} as const;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

export default async function Home() {
  const locale = await getLocale();
  const copy = COPY[locale];
  const [latest, topRated] = await Promise.all([
    listItems({ page: 1, pageSize: 8, sort: "latest", locale }),
    listTopRatedItems({ limit: 12, locale }),
  ]);

  return (
    <>
      <SiteHeader />

      <main id="main" className="flex-1">
        <section
          aria-label={copy.searchAria}
          className="on-dark border-b-[3px] border-ink bg-ink text-paper ink-texture"
        >
          <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 sm:py-4">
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

          <div className="relative mx-auto max-w-6xl px-4 pb-7 pt-5 sm:px-6 sm:pb-9 sm:pt-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="stamp text-brick">1900—2005</span>
              <span className="font-mono text-[10px] font-bold tracking-[0.24em] text-ink-muted">
                {copy.archive}
              </span>
              <span className="hidden h-px flex-1 bg-ink/25 sm:block" />
              <span className="hidden border-2 border-ink bg-card px-2 py-1 font-mono text-[10px] font-bold sm:inline-block">
                {format(copy.total, { count: latest.pagination.total })}
              </span>
            </div>

            <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-8">
              <div>
                <h1 className="max-w-2xl font-serif text-[2rem] font-black leading-[1.05] tracking-tight text-ink sm:text-4xl lg:text-[3.25rem]">
                  {copy.hero1}
                  <br />
                  <span className="relative inline-block">
                    <span className="relative z-10">{copy.hero2}</span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-1 z-0 h-4 -rotate-1 bg-mustard/80 sm:bottom-1.5 sm:h-5"
                    />
                  </span>
                </h1>

                <p className="mt-3 hidden max-w-xl text-pretty text-sm leading-6 text-ink-muted sm:block sm:text-base sm:leading-7">
                  {copy.intro}
                </p>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  <LocaleLink href="#categories" className="btn btn-primary">
                    {copy.openDrawers}
                  </LocaleLink>
                  <LocaleLink
                    href="#latest"
                    className="btn btn-ghost hidden sm:inline-flex"
                  >
                    {copy.latest}
                  </LocaleLink>
                </div>

                <p className="mt-3 hidden font-mono text-[10px] font-bold tracking-[0.14em] text-ink-muted sm:block">
                  {copy.eraShort}
                </p>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="eyebrow text-brick">{copy.marqueeEyebrow}</p>
                    <h2 className="mt-1 font-serif text-xl font-black text-ink sm:text-2xl">
                      {copy.marqueeTitle}
                    </h2>
                  </div>
                  <span className="hidden font-mono text-[9px] font-bold tracking-[0.16em] text-ink-muted sm:inline">
                    {format(copy.total, { count: latest.pagination.total })}
                  </span>
                </div>
                <div className="mt-3">
                  <NostalgiaMarquee items={topRated} />
                </div>
              </div>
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
              <p className="eyebrow text-brick">{copy.drawerEyebrow}</p>
              <h2
                id="categories-title"
                className="mt-2 font-serif text-3xl font-black text-ink sm:text-4xl"
              >
                {copy.drawerTitle}
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-ink-muted">
              {copy.drawerNote}
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_LIST.map((category, index) => (
              <LocaleLink
                key={category.key}
                href={`/category/${category.key}`}
                className="group relative flex min-h-[230px] flex-col justify-between overflow-hidden border-[2.5px] border-ink bg-card p-5 shadow-hard transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-hard-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex h-14 w-14 items-center justify-center border-2 border-ink font-serif text-2xl font-black shadow-hard-sm ${category.tone}`}
                    aria-hidden="true"
                  >
                    {categoryChar(category.key, locale)}
                  </span>
                  <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
                    0{index + 1}
                  </span>
                </div>

                <div className="relative z-10">
                  <h3 className="font-serif text-3xl font-black text-ink transition-colors group-hover:text-brick">
                    {categoryLabel(category.key, locale)}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-ink-muted">
                    {categoryDescription(category.key, locale)}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.16em] text-brick">
                    {copy.openDrawer}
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
                  {categoryChar(category.key, locale)}
                </span>
              </LocaleLink>
            ))}
          </div>
        </section>

        <section className="border-y-[3px] border-ink bg-card/70">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6 sm:py-12">
            {copy.browseWays.map((item, index) => (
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
              <p className="eyebrow text-brick">{copy.latestEyebrow}</p>
              <h2
                id="latest-title"
                className="mt-2 font-serif text-3xl font-black text-ink sm:text-4xl"
              >
                {copy.latestTitle}
              </h2>
            </div>
            <LocaleLink
              href="/search"
              className="inline-flex min-h-11 items-center gap-2 border-b-2 border-ink text-sm font-bold text-ink transition-colors hover:border-brick hover:text-brick"
            >
              {copy.browseAll}
            </LocaleLink>
          </div>

          {latest.items.length > 0 ? (
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {latest.items.map((item, index) => (
                <ItemCard key={item.id} item={item} index={index} />
              ))}
            </div>
          ) : (
            <div className="mt-7">
              <EmptyState title={copy.emptyTitle} description={copy.emptyBody} />
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
