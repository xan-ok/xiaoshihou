import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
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
              这一页，
              <br />
              被时光收走了
            </h1>
            <p className="mt-4 text-sm leading-7 text-ink-muted">
              可能是链接过期、条目被合并，或者它从来就没有存在过。
              别急，回去翻翻别的抽屉。
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/" className="btn btn-primary">
                回到首页
              </Link>
              <Link href="/#categories" className="btn btn-ghost">
                打开四个抽屉
              </Link>
              <Link href="/search" className="btn btn-ghost">
                搜索条目
              </Link>
            </div>
            <div className="mt-10 border-t-2 border-dashed border-ink/30 pt-5 font-mono text-[10px] tracking-[0.16em] text-ink-muted">
              ERROR CODE / 404 · MEMORY NOT FOUND
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
