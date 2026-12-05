import { LocaleLink } from "@/components/locale-link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": {
    title1: "这一页，",
    title2: "被时光收走了",
    body: "可能是链接过期、条目被合并，或者它从来就没有存在过。别急，回去翻翻别的抽屉。",
    home: "回到首页",
    drawers: "打开四个抽屉",
    search: "搜索条目",
    code: "ERROR CODE / 404 · MEMORY NOT FOUND",
  },
  "zh-tw": {
    title1: "這一頁，",
    title2: "被時光收走了",
    body: "可能是連結過期、條目被合併，或者它從來就沒有存在過。別急，回去翻翻別的抽屜。",
    home: "回到首頁",
    drawers: "打開四個抽屜",
    search: "搜尋條目",
    code: "ERROR CODE / 404 · MEMORY NOT FOUND",
  },
  en: {
    title1: "This page",
    title2: "was taken by time",
    body: "The link may have expired, the entry may have been merged, or it may never have existed. Don't worry—go look in another drawer.",
    home: "Back home",
    drawers: "Open the four drawers",
    search: "Search entries",
    code: "ERROR CODE / 404 · MEMORY NOT FOUND",
  },
} as const;

export default async function NotFound() {
  const locale = await getLocale();
  const copy = COPY[locale];

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-24">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 select-none font-mono text-[10rem] font-black leading-none text-ink/[0.05] sm:text-[16rem]"
          >
            404
          </span>
          <div className="relative mx-auto max-w-xl text-center">
            <span className="stamp text-brick">LOST & FOUND</span>
            <h1 className="mt-5 font-serif text-4xl font-black leading-tight text-ink sm:text-5xl">
              {copy.title1}
              <br />
              {copy.title2}
            </h1>
            <p className="mt-4 text-sm leading-7 text-ink-muted">{copy.body}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <LocaleLink href="/" className="btn btn-primary">
                {copy.home}
              </LocaleLink>
              <LocaleLink href="/#categories" className="btn btn-ghost">
                {copy.drawers}
              </LocaleLink>
              <LocaleLink href="/search" className="btn btn-ghost">
                {copy.search}
              </LocaleLink>
            </div>
            <div className="mt-10 border-t-2 border-dashed border-ink/30 pt-5 font-mono text-[10px] tracking-[0.16em] text-ink-muted">
              {copy.code}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
