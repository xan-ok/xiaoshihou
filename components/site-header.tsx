import { Avatar } from "@/components/avatar";
import { LocaleLink } from "@/components/locale-link";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": {
    home: "小时候首页",
    brand: "小时候",
    tagline: "老物件与旧时光",
    nav: "主导航",
    categories: "分类",
    plaza: "怀旧广场",
    feedback: "反馈",
    admin: "后台",
    submit: "投稿",
    profile: "个人中心",
    logout: "退出",
    login: "登录",
    register: "注册",
  },
  "zh-tw": {
    home: "小時候首頁",
    brand: "小時候",
    tagline: "老物件與舊時光",
    nav: "主導覽",
    categories: "分類",
    plaza: "懷舊廣場",
    feedback: "回饋",
    admin: "後台",
    submit: "投稿",
    profile: "個人中心",
    logout: "登出",
    login: "登入",
    register: "註冊",
  },
  en: {
    home: "Childhood home",
    brand: "Childhood",
    tagline: "Old objects, old times",
    nav: "Main navigation",
    categories: "Categories",
    plaza: "Plaza",
    feedback: "Feedback",
    admin: "Admin",
    submit: "Submit",
    profile: "Profile",
    logout: "Log out",
    login: "Log in",
    register: "Sign up",
  },
} as const;

export async function SiteHeader() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  const copy = COPY[locale];

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2 sm:px-6">
        <LocaleLink
          href="/"
          aria-label={copy.home}
          className="group flex min-h-12 items-center gap-3"
        >
          <span className="relative inline-flex -rotate-2 items-center justify-center border-[2.5px] border-ink bg-brick px-3 py-1.5 font-serif text-xl font-black tracking-[0.18em] text-paper shadow-hard-sm transition-transform duration-200 group-hover:rotate-0 sm:text-2xl">
            {copy.brand}
            <span
              aria-hidden="true"
              className="absolute -right-2 -top-2 h-2.5 w-2.5 rounded-full border-2 border-ink bg-mustard"
            />
          </span>
          <span className="hidden text-[10px] font-medium leading-[1.4] tracking-[0.16em] text-ink-muted sm:block">
            {copy.tagline}
            <br />
            <span className="font-mono text-[9px]">EST. 1900—2005</span>
          </span>
        </LocaleLink>

        <nav
          aria-label={copy.nav}
          className="flex flex-wrap items-center justify-end gap-x-1 text-sm"
        >
          <LocaleLink href="/#categories" className="nav-link">
            {copy.categories}
          </LocaleLink>
          <LocaleLink href="/plaza" className="nav-link">
            {copy.plaza}
          </LocaleLink>
          <LocaleLink href="/feedback" className="nav-link">
            {copy.feedback}
          </LocaleLink>

          {user ? (
            <>
              {user.role === "admin" ? (
                <LocaleLink href="/admin" className="nav-link">
                  {copy.admin}
                </LocaleLink>
              ) : null}
              <LocaleLink href="/submit" className="nav-link">
                {copy.submit}
              </LocaleLink>
              <LocaleLink
                href="/me"
                aria-label={copy.profile}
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
              </LocaleLink>
              <form action="/api/v1/auth/logout" method="post">
                <button type="submit" className="nav-link">
                  {copy.logout}
                </button>
              </form>
            </>
          ) : (
            <>
              <LocaleLink href="/login" className="nav-link">
                {copy.login}
              </LocaleLink>
              <LocaleLink
                href="/register"
                className="btn btn-ink ml-1 px-4 text-sm hover:bg-brick"
              >
                {copy.register}
              </LocaleLink>
            </>
          )}
          <LocaleSwitcher />
        </nav>
      </div>
    </header>
  );
}
