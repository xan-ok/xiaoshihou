import Link from "next/link";

const years = "1900 · 1910 · 1920 · 1930 · 1940 · 1950 · 1960 · 1970 · ";
const yearsTail = "1980 · 1990 · 2000 · 永远的小时候 · ";

export function SiteFooter() {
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
              别让这些老东西，
              <span className="text-mustard">被忘记。</span>
            </p>
            <p className="mt-3 max-w-lg text-sm leading-6 text-paper/65">
              记录有年代感的老物件、玩过的游戏、吃过的零食和听过的声音。
              浏览免登录，投稿与补充共同续写这份档案。
            </p>
            <p className="mt-2 max-w-lg border-l-2 border-mustard pl-3 text-xs leading-5 text-paper/70">
              小时候是公益、非盈利的怀旧档案项目：不设付费会员，不投放商业广告。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/#categories"
              className="inline-flex min-h-11 items-center border-2 border-paper/40 px-3 text-xs font-bold tracking-wide text-paper/80 transition-colors hover:border-mustard hover:text-mustard"
            >
              四个抽屉
            </Link>
            <Link
              href="/plaza"
              className="inline-flex min-h-11 items-center border-2 border-paper/40 px-3 text-xs font-bold tracking-wide text-paper/80 transition-colors hover:border-mustard hover:text-mustard"
            >
              怀旧广场
            </Link>
            <Link
              href="/search"
              className="inline-flex min-h-11 items-center border-2 border-paper/40 px-3 text-xs font-bold tracking-wide text-paper/80 transition-colors hover:border-mustard hover:text-mustard"
            >
              翻找条目
            </Link>
            <Link
              href="/api/v1/health"
              className="inline-flex min-h-11 items-center border-2 border-paper/40 px-3 text-xs font-bold tracking-wide text-paper/80 transition-colors hover:border-mustard hover:text-mustard"
            >
              服务状态
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-paper/20 pt-4 text-xs font-bold">
          <span className="font-mono text-[10px] tracking-[0.16em] text-paper/55">
            规则与协议
          </span>
          <Link
            href="/terms"
            className="inline-flex min-h-11 items-center text-paper/80 transition-colors hover:text-mustard"
          >
            用户协议
          </Link>
          <Link
            href="/privacy"
            className="inline-flex min-h-11 items-center text-paper/80 transition-colors hover:text-mustard"
          >
            隐私政策
          </Link>
          <Link
            href="/guidelines"
            className="inline-flex min-h-11 items-center text-paper/80 transition-colors hover:text-mustard"
          >
            社区公约
          </Link>
          <Link
            href="/takedown"
            className="inline-flex min-h-11 items-center text-paper/80 transition-colors hover:text-mustard"
          >
            侵权投诉
          </Link>
          <Link
            href="/feedback"
            className="inline-flex min-h-11 items-center text-paper/80 transition-colors hover:text-mustard"
          >
            用户反馈
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-paper/20 pt-5 font-mono text-[10px] tracking-[0.12em] text-paper/70">
          <span>小时候 · 怀旧档案</span>
          <span>公益 · 非盈利</span>
          <span>1900—2005</span>
          <span>持续收录中</span>
          <span className="sm:ml-auto">MEMORY ARCHIVE / OPEN FOREVER</span>
        </div>
      </div>
    </footer>
  );
}
