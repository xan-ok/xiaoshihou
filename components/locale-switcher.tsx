"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCopy, useLocale } from "@/lib/i18n/client";
import {
  LOCALE_COOKIE,
  LOCALE_NAMES,
  LOCALES,
  LOCALE_SHORT,
  switchLocalePath,
  type Locale,
} from "@/lib/i18n/config";

const COPY = {
  "zh-cn": { label: "切换语言", hint: "当前页面保持不变" },
  "zh-tw": { label: "切換語言", hint: "目前頁面保持不變" },
  en: { label: "Switch language", hint: "Stay on this page" },
} as const;

export function LocaleSwitcher({
  variant = "light",
}: {
  variant?: "light" | "dark";
}) {
  const locale = useLocale();
  const copy = useCopy(COPY);
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() => LOCALES.indexOf(locale));
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const dark = variant === "dark";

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
    document
      .getElementById(`${listId}-${active}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  function openList() {
    setActive(LOCALES.indexOf(locale));
    setOpen(true);
  }

  function choose(next: Locale) {
    setOpen(false);
    buttonRef.current?.focus();
    if (next === locale) return;

    const secure = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax${secure}`;

    router.push(
      switchLocalePath(
        pathname || `/${locale}`,
        next,
        window.location.search,
        window.location.hash,
      ),
    );
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (!open) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openList();
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, LOCALES.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(LOCALES.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(LOCALES[active]);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  const triggerClass = dark
    ? "inline-flex min-h-11 items-center gap-1.5 border-2 border-paper/40 bg-transparent px-2 font-mono text-[10px] font-bold tracking-[0.08em] text-paper/80 transition-colors hover:border-mustard hover:text-mustard focus-visible:border-mustard"
    : "inline-flex min-h-11 items-center gap-1.5 border-2 border-ink bg-card px-2 font-mono text-[10px] font-bold tracking-[0.08em] text-ink transition-colors hover:bg-mustard/30";

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-label={copy.label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        title={copy.hint}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={triggerClass}
      >
        <span aria-hidden="true" className={dark ? "text-paper/55" : "text-ink-muted"}>
          {LOCALE_SHORT[locale]}
        </span>
        <span
          aria-hidden="true"
          className={`text-[9px] transition-transform ${open ? "rotate-180" : ""}`}
        >
          ▾
        </span>
      </button>

      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={copy.label}
          className="absolute right-0 z-50 mt-2 w-40 border-2 border-ink bg-card text-ink shadow-hard"
        >
          {LOCALES.map((value, index) => {
            const selected = value === locale;
            return (
              <li
                key={value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={selected}
                onMouseDown={(event) => {
                  event.preventDefault();
                  choose(value);
                }}
                onMouseEnter={() => setActive(index)}
                className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 text-sm transition-colors ${
                  index === active ? "bg-mustard/40" : ""
                } ${selected ? "font-black text-brick" : "text-ink"}`}
              >
                <span>{LOCALE_NAMES[value]}</span>
                {selected ? <span aria-hidden="true">✓</span> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
