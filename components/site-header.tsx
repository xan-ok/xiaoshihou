import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { getSessionUser } from "@/lib/auth/session";

export async function SiteHeader() {
  const user = await getSessionUser();

  return (
    <header className="border-b border-line bg-paper/90">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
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

        <nav
          aria-label="主导航"
          className="flex flex-wrap items-center gap-1 text-sm"
        >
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

          {user ? (
            <>
              {user.role === "admin" ? (
                <Link
                  href="/admin"
                  className="inline-flex min-h-11 items-center rounded-md px-3 text-brick transition-colors hover:text-brick-deep"
                >
                  后台
                </Link>
              ) : null}
              <Link
                href="/submit"
                className="inline-flex min-h-11 items-center rounded-md px-3 text-ink-muted transition-colors hover:text-brick"
              >
                投稿
              </Link>
              <Link
                href="/me"
                aria-label="个人中心"
                className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-ink-muted transition-colors hover:text-brick"
              >
                <Avatar
                  username={user.username}
                  avatarKey={user.avatarKey}
                  size={28}
                />
                <span className="hidden max-w-24 truncate sm:inline">
                  {user.username}
                </span>
              </Link>
              <form action="/api/v1/auth/logout" method="post">
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center rounded-md px-3 text-ink-muted transition-colors hover:text-brick"
                >
                  退出
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-md px-3 text-ink-muted transition-colors hover:text-brick"
              >
                登录
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-11 items-center rounded-full bg-brick px-4 text-white transition-colors hover:bg-brick-deep"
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
