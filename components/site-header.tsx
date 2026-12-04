import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-paper/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex min-h-11 items-baseline gap-3 rounded-md px-1"
        >
          <span className="font-serif text-2xl font-semibold tracking-wide text-brick">
            小时候
          </span>
          <span className="hidden text-sm text-ink-muted sm:inline">
            老物件与旧时光
          </span>
        </Link>
        <nav aria-label="主导航" className="flex items-center gap-1 text-sm">
          <Link
            href="/#categories"
            className="inline-flex min-h-11 items-center rounded-md px-3 text-ink-muted transition-colors hover:text-brick"
          >
            分类
          </Link>
          <Link
            href="/search"
            className="inline-flex min-h-11 items-center rounded-md px-3 text-ink-muted transition-colors hover:text-brick"
          >
            搜索
          </Link>
        </nav>
      </div>
    </header>
  );
}
