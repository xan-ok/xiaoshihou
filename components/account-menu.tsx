"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LocaleLink } from "@/components/locale-link";
import { ACCOUNT_NAV } from "@/lib/account-nav";
import { useCopy } from "@/lib/i18n/client";

type AccountMenuProps = {
  username: string;
  avatarUrl: string | null;
  role: string;
  unreadCount: number;
};

export function AccountMenu({
  username,
  avatarUrl,
  role,
  unreadCount,
}: AccountMenuProps) {
  const copy = useCopy(ACCOUNT_NAV);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const items = menuRef.current?.querySelectorAll<HTMLElement>(
      '[role="menuitem"]',
    );
    items?.[0]?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(index + 1) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  const links = [
    { href: "/me", label: copy.profile },
    { href: "/me/inbox", label: copy.inbox, badge: unreadCount },
    { href: "/me/submissions", label: copy.submissions },
    { href: "/me/posts", label: copy.posts },
    { href: "/me/favorites", label: copy.favorites },
    { href: "/me/follows", label: copy.follows },
    { href: "/me/supplements", label: copy.supplements },
    { href: "/me/comments", label: copy.comments },
  ];

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${copy.menuLabel} · ${username}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => (open ? setOpen(false) : setOpen(true))}
        onKeyDown={(event) => {
          if (
            !open &&
            (event.key === "ArrowDown" ||
              event.key === "Enter" ||
              event.key === " ")
          ) {
            event.preventDefault();
            setOpen(true);
          } else if (event.key === "Escape" && open) {
            event.preventDefault();
            close();
          }
        }}
        className="group inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-1.5 text-ink-muted transition-colors hover:text-brick sm:px-2"
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt=""
            width={30}
            height={30}
            className="h-[30px] w-[30px] shrink-0 rounded-full border-2 border-ink object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border-2 border-ink bg-mustard font-serif text-xs font-black text-ink"
          >
            {username.trim().slice(0, 1).toUpperCase() || "?"}
          </span>
        )}
        <span className="hidden max-w-24 truncate text-sm font-semibold sm:inline">
          {username}
        </span>
        <span aria-hidden="true" className="text-[9px]">
          {open ? "▴" : "▾"}
        </span>
      </button>

      {open ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={copy.menuLabel}
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 z-50 mt-2 w-56 border-2 border-ink bg-card text-ink shadow-hard"
        >
          <div className="border-b-2 border-ink bg-paper-deep/60 px-3 py-2">
            <p className="truncate text-sm font-black">{username}</p>
            <p className="font-mono text-[9px] font-bold tracking-[0.14em] text-ink-muted">
              {copy.menuLabel}
              {role === "admin" ? " · ADMIN" : ""}
            </p>
          </div>

          <div className="p-1.5">
            {links.map((link) => (
              <LocaleLink
                key={link.href}
                href={link.href}
                role="menuitem"
                tabIndex={-1}
                onClick={() => setOpen(false)}
                className="flex min-h-10 items-center justify-between gap-2 px-2.5 text-sm font-semibold text-ink-muted transition-colors hover:bg-mustard/35 hover:text-ink focus:bg-mustard/35 focus:text-ink focus:outline-none"
              >
                <span>{link.label}</span>
                {link.badge && link.badge > 0 ? (
                  <span className="border-2 border-ink bg-brick px-1.5 py-0.5 font-mono text-[9px] font-bold text-paper">
                    {link.badge > 99 ? "99+" : link.badge}
                  </span>
                ) : null}
              </LocaleLink>
            ))}
          </div>

          <form action="/api/v1/auth/logout" method="post" className="border-t-2 border-ink p-1.5">
            <button
              type="submit"
              role="menuitem"
              tabIndex={-1}
              className="flex min-h-10 w-full items-center px-2.5 text-left text-sm font-semibold text-brick transition-colors hover:bg-brick hover:text-paper focus:bg-brick focus:text-paper focus:outline-none"
            >
              {copy.logout}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
