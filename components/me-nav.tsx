"use client";

import { usePathname } from "next/navigation";
import { LocaleLink } from "@/components/locale-link";
import { ACCOUNT_NAV } from "@/lib/account-nav";
import { useCopy, useLocale } from "@/lib/i18n/client";
import { withLocalePath } from "@/lib/i18n/config";

const ITEMS = [
  { href: "/me", key: "profile" },
  { href: "/me/inbox", key: "inbox" },
  { href: "/me/submissions", key: "submissions" },
  { href: "/me/posts", key: "posts" },
  { href: "/me/favorites", key: "favorites" },
  { href: "/me/follows", key: "follows" },
  { href: "/me/supplements", key: "supplements" },
  { href: "/me/comments", key: "comments" },
] as const;

export function MeNav({ unreadCount }: { unreadCount: number }) {
  const locale = useLocale();
  const copy = useCopy(ACCOUNT_NAV);
  const pathname = usePathname();

  return (
    <nav aria-label={copy.navAria} className="flex flex-wrap gap-2">
      {ITEMS.map((item) => {
        const full = withLocalePath(locale, item.href);
        const active =
          item.href === "/me"
            ? pathname === full
            : pathname === full || pathname.startsWith(`${full}/`);

        return (
          <LocaleLink
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`chip ${active ? "chip-active" : ""}`}
          >
            {copy[item.key]}
            {item.key === "inbox" && unreadCount > 0 ? (
              <span
                className={`border-2 border-ink px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                  active ? "bg-brick text-paper" : "bg-mustard text-ink"
                }`}
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            ) : null}
          </LocaleLink>
        );
      })}
    </nav>
  );
}
