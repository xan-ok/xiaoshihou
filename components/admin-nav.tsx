"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/admin", label: "概览" },
  { href: "/admin/items", label: "条目" },
  { href: "/admin/posts", label: "广场帖子" },
  { href: "/admin/comments", label: "评论" },
  { href: "/admin/supplements", label: "补充审核" },
  { href: "/admin/reports", label: "举报" },
  { href: "/admin/feedback", label: "反馈" },
  { href: "/admin/messages", label: "站内信" },
  { href: "/admin/users", label: "用户" },
  { href: "/admin/settings", label: "账号" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="后台导航"
      className="-mx-4 mt-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
    >
      <div className="flex w-max min-w-full items-center gap-2">
        {NAV.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center border-2 px-3.5 text-sm font-bold transition-colors ${
                active
                  ? "border-paper bg-paper text-ink"
                  : "border-paper/35 text-paper/70 hover:border-mustard hover:text-mustard"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
