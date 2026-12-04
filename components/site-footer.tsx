import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pb-8 text-sm text-ink-muted sm:px-6">
      <div className="flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p>小时候 · 怀旧主题网站</p>
        <div className="flex flex-wrap items-center gap-4">
          <span>当前阶段：M2 浏览与搜索</span>
          <Link
            href="/api/v1/health"
            className="inline-flex min-h-11 items-center hover:text-brick"
          >
            服务状态
          </Link>
        </div>
      </div>
    </footer>
  );
}
