import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { getSessionUser } from "@/lib/auth/session";

export async function SiteHeader() {
  const user = await getSessionUser();

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2 sm:px-6">
        <Link
          href="/"
          aria-label="小时候首页"
          className="group flex min-h-12 items-center gap-3"
        >
          <span className="relative inline-flex -rotate-2 items-center justify-center border-[2.5px] border-ink bg-brick px-3 py-1.5 font-serif text-xl font-black tracking-[0.18em] text-paper shadow-hard-sm transition-transform duration-200 group-hover:rotate-0 sm:text-2xl">
            小时候
            <span
              aria-hidden="true"
              className="absolute -right-2 -top-2 h-2.5 w-2.5 rounded-full border-2 border-ink bg-mustard"
            />
          </span>
          <span className="hidden text-[10px] font-medium leading-[1.4] tracking-[0.16em] text-ink-muted sm:block">
            老物件与旧时光
            <br />
            <span className="font-mono text-[9px]">EST. 1900—2005</span>
          </span>
        </Link>

        <nav
          aria-label="主导航"
          className="flex flex-wrap items-center justify-end gap-x-1 text-sm"
        >
          <Link href="/#categories" className="nav-link">
            分类
          </Link>
          <Link href="/plaza" className="nav-link">
            怀旧广场
          </Link>
          <Link href="/feedback" className="nav-link">
            反馈
          </Link>

          {user ? (
            <>
              {user.role === "admin" ? (
                <Link href="/admin" className="nav-link">
                  后台
                </Link>
              ) : null}
              <Link href="/submit" className="nav-link">
                投稿
              </Link>
              <Link
                href="/me"
                aria-label="个人中心"
                className="group inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-1.5 text-ink-muted transition-colors hover:text-brick sm:px-2"
              >
                <Avatar
                  username={user.username}
                  avatarKey={user.avatarKey}
                  size={30}
                />
                <span className="hidden max-w-24 truncate text-sm font-semibold sm:inline">
                  {user.username}
                </span>
              </Link>
              <form action="/api/v1/auth/logout" method="post">
                <button type="submit" className="nav-link">
                  退出
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">
                登录
              </Link>
              <Link
                href="/register"
                className="btn btn-ink ml-1 px-4 text-sm hover:bg-brick"
              >
                注册
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
