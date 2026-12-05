import { LocaleLink } from "@/components/locale-link";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": {
    yearsTail: "永远的小时候",
    headline1: "别让这些老东西，",
    headline2: "被忘记。",
    intro:
      "记录有年代感的老物件、玩过的游戏、吃过的零食和听过的声音。浏览免登录，投稿与补充共同续写这份档案。",
    nonprofit:
      "小时候是公益、非盈利的怀旧档案项目：不设付费会员，不投放商业广告。",
    drawers: "四个抽屉",
    plaza: "怀旧广场",
    search: "翻找条目",
    status: "服务状态",
    legal: "规则与协议",
    terms: "用户协议",
    privacy: "隐私政策",
    guidelines: "社区公约",
    takedown: "侵权投诉",
    feedback: "用户反馈",
    brand: "小时候 · 怀旧档案",
    nonprofitShort: "公益 · 非盈利",
    collecting: "持续收录中",
    archive: "MEMORY ARCHIVE / OPEN FOREVER",
  },
  "zh-tw": {
    yearsTail: "永遠的小時候",
    headline1: "別讓這些老東西，",
    headline2: "被忘記。",
    intro:
      "記錄有年代感的老物件、玩過的遊戲、吃過的零食和聽過的聲音。瀏覽免登入，投稿與補充共同續寫這份檔案。",
    nonprofit:
      "小時候是公益、非盈利的懷舊檔案專案：不設付費會員，不投放商業廣告。",
    drawers: "四個抽屜",
    plaza: "懷舊廣場",
    search: "翻找條目",
    status: "服務狀態",
    legal: "規則與協議",
    terms: "使用者協議",
    privacy: "隱私政策",
    guidelines: "社群公約",
    takedown: "侵權投訴",
    feedback: "使用者回饋",
    brand: "小時候 · 懷舊檔案",
    nonprofitShort: "公益 · 非盈利",
    collecting: "持續收錄中",
    archive: "MEMORY ARCHIVE / OPEN FOREVER",
  },
  en: {
    yearsTail: "Childhood forever",
    headline1: "Don't let these old things",
    headline2: "be forgotten.",
    intro:
      "An archive of vintage objects, games we played, snacks we ate, and sounds we heard. Browsing needs no account; submissions and supplements keep the archive going.",
    nonprofit:
      "Childhood is a public-benefit, non-profit nostalgia archive: no paid memberships and no commercial ads.",
    drawers: "Four drawers",
    plaza: "Nostalgia Plaza",
    search: "Browse entries",
    status: "Service status",
    legal: "Rules & policies",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    guidelines: "Community Guidelines",
    takedown: "Copyright Takedown",
    feedback: "Feedback",
    brand: "Childhood · Memory Archive",
    nonprofitShort: "Public benefit · Non-profit",
    collecting: "Always collecting",
    archive: "MEMORY ARCHIVE / OPEN FOREVER",
  },
} as const;

const years = "1900 · 1910 · 1920 · 1930 · 1940 · 1950 · 1960 · 1970 · ";
const yearsHead = "1980 · 1990 · 2000 · ";

export async function SiteFooter() {
  const locale = await getLocale();
  const copy = COPY[locale];
  const yearsTail = `${yearsHead}${copy.yearsTail} · `;

  return (
    <footer className="on-dark mt-auto border-t-[3px] border-ink bg-ink text-paper">
      <div className="marquee border-b border-paper/20 py-2.5">
        <div className="marquee-track font-mono text-[11px] tracking-[0.22em] text-paper/70">
          <span className="pr-2">
            {years}
            {yearsTail}
          </span>
          <span aria-hidden="true" className="pr-2">
            {years}
            {yearsTail}
          </span>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 py-9 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-serif text-3xl font-black leading-tight sm:text-4xl">
              {copy.headline1}
              <span className="text-mustard">{copy.headline2}</span>
            </p>
            <p className="mt-3 max-w-lg text-sm leading-6 text-paper/65">
              {copy.intro}
            </p>
            <p className="mt-2 max-w-lg border-l-2 border-mustard pl-3 text-xs leading-5 text-paper/70">
              {copy.nonprofit}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <LocaleLink
              href="/#categories"
              className="inline-flex min-h-11 items-center border-2 border-paper/40 px-3 text-xs font-bold tracking-wide text-paper/80 transition-colors hover:border-mustard hover:text-mustard"
            >
              {copy.drawers}
            </LocaleLink>
            <LocaleLink
              href="/plaza"
              className="inline-flex min-h-11 items-center border-2 border-paper/40 px-3 text-xs font-bold tracking-wide text-paper/80 transition-colors hover:border-mustard hover:text-mustard"
            >
              {copy.plaza}
            </LocaleLink>
            <LocaleLink
              href="/search"
              className="inline-flex min-h-11 items-center border-2 border-paper/40 px-3 text-xs font-bold tracking-wide text-paper/80 transition-colors hover:border-mustard hover:text-mustard"
            >
              {copy.search}
            </LocaleLink>
            <LocaleLink
              href="/api/v1/health"
              className="inline-flex min-h-11 items-center border-2 border-paper/40 px-3 text-xs font-bold tracking-wide text-paper/80 transition-colors hover:border-mustard hover:text-mustard"
            >
              {copy.status}
            </LocaleLink>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-paper/20 pt-4 text-xs font-bold">
          <span className="font-mono text-[10px] tracking-[0.16em] text-paper/55">
            {copy.legal}
          </span>
          <LocaleLink
            href="/terms"
            className="inline-flex min-h-11 items-center text-paper/80 transition-colors hover:text-mustard"
          >
            {copy.terms}
          </LocaleLink>
          <LocaleLink
            href="/privacy"
            className="inline-flex min-h-11 items-center text-paper/80 transition-colors hover:text-mustard"
          >
            {copy.privacy}
          </LocaleLink>
          <LocaleLink
            href="/guidelines"
            className="inline-flex min-h-11 items-center text-paper/80 transition-colors hover:text-mustard"
          >
            {copy.guidelines}
          </LocaleLink>
          <LocaleLink
            href="/takedown"
            className="inline-flex min-h-11 items-center text-paper/80 transition-colors hover:text-mustard"
          >
            {copy.takedown}
          </LocaleLink>
          <LocaleLink
            href="/feedback"
            className="inline-flex min-h-11 items-center text-paper/80 transition-colors hover:text-mustard"
          >
            {copy.feedback}
          </LocaleLink>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-paper/20 pt-5 font-mono text-[10px] tracking-[0.12em] text-paper/70">
          <span>{copy.brand}</span>
          <span>{copy.nonprofitShort}</span>
          <span>1900—2005</span>
          <span>{copy.collecting}</span>
          <span className="sm:ml-auto">{copy.archive}</span>
          <LocaleSwitcher variant="dark" />
        </div>
      </div>
    </footer>
  );
}
