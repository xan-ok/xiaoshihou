"use client";

import { usePathname } from "next/navigation";
import { LocaleLink } from "@/components/locale-link";
import { useCopy, useLocale } from "@/lib/i18n/client";

const COPY = {
  "zh-cn": {
    navLabel: "后台导航",
    overview: "概览",
    analytics: "数据看板",
    items: "条目",
    posts: "广场帖子",
    comments: "评论",
    supplements: "补充审核",
    reports: "举报",
    feedback: "反馈",
    messages: "站内信",
    users: "用户",
    settings: "账号",
  },
  "zh-tw": {
    navLabel: "後台導覽",
    overview: "總覽",
    analytics: "資料看板",
    items: "條目",
    posts: "廣場貼文",
    comments: "評論",
    supplements: "補充審核",
    reports: "檢舉",
    feedback: "回饋",
    messages: "站內信",
    users: "使用者",
    settings: "帳號",
  },
  en: {
    navLabel: "Admin navigation",
    overview: "Overview",
    analytics: "Analytics",
    items: "Entries",
    posts: "Plaza posts",
    comments: "Comments",
    supplements: "Supplements",
    reports: "Reports",
    feedback: "Feedback",
    messages: "Messages",
    users: "Users",
    settings: "Account",
  },
} as const;

const NAV = [
  { href: "/admin", key: "overview" },
  { href: "/admin/analytics", key: "analytics" },
  { href: "/admin/items", key: "items" },
  { href: "/admin/posts", key: "posts" },
  { href: "/admin/comments", key: "comments" },
  { href: "/admin/supplements", key: "supplements" },
  { href: "/admin/reports", key: "reports" },
  { href: "/admin/feedback", key: "feedback" },
  { href: "/admin/messages", key: "messages" },
  { href: "/admin/users", key: "users" },
  { href: "/admin/settings", key: "settings" },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  const locale = useLocale();
  const copy = useCopy(COPY);
  const path = pathname.startsWith(`/${locale}`)
    ? pathname.slice(locale.length + 1) || "/"
    : pathname;

  return (
    <nav
      aria-label={copy.navLabel}
      className="-mx-4 mt-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
    >
      <div className="flex w-max min-w-full items-center gap-2">
        {NAV.map((item) => {
          const active =
            item.href === "/admin"
              ? path === "/admin"
              : path.startsWith(item.href);
          return (
            <LocaleLink
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center border-2 px-3.5 text-sm font-bold transition-colors ${
                active
                  ? "border-paper bg-paper text-ink"
                  : "border-paper/35 text-paper/70 hover:border-mustard hover:text-mustard"
              }`}
            >
              {copy[item.key]}
            </LocaleLink>
          );
        })}
      </div>
    </nav>
  );
}
