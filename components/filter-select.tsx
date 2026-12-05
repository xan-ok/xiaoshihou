"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale } from "@/lib/i18n/client";

type Option = {
  value: string;
  label: string;
};

const ALL_LABEL = { "zh-cn": "全部", "zh-tw": "全部", en: "All" } as const;

function compactDarkClass(dark: boolean) {
  return dark
    ? "flex h-full min-h-11 w-full items-center justify-between gap-1 border-0 bg-transparent px-2.5 text-left text-xs font-bold text-paper transition-colors hover:bg-paper/10 focus-visible:bg-paper/10"
    : "flex h-full min-h-11 w-full items-center justify-between gap-1 border-0 bg-transparent px-2.5 text-left text-xs font-bold text-ink transition-colors hover:bg-mustard/30 focus-visible:bg-mustard/30";
}

export function FilterSelect({
  name,
  label,
  options,
  defaultValue = "",
  placeholder,
  dark = false,
  compact = false,
  align = "left",
  className = "",
}: {
  name: string;
  label: string;
  options: Option[];
  defaultValue?: string;
  placeholder?: string;
  dark?: boolean;
  compact?: boolean;
  align?: "left" | "right";
  className?: string;
}) {
  const locale = useLocale();
  const resolvedPlaceholder = placeholder ?? ALL_LABEL[locale];
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const allOptions = [
    { value: "", label: resolvedPlaceholder },
    ...options,
  ];
  const current = allOptions.find((option) => option.value === value) ?? allOptions[0];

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

  function openList() {
    const index = allOptions.findIndex((option) => option.value === value);
    setActive(index >= 0 ? index : 0);
    setOpen(true);
  }

  function commit(index: number) {
    const option = allOptions[index];
    if (!option) return;
    setValue(option.value);
    setOpen(false);
    buttonRef.current?.focus();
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
      setActive((index) => Math.min(index + 1, allOptions.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(allOptions.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      commit(active);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  const buttonClass = compact
    ? compactDarkClass(dark)
    : dark
      ? "flex min-h-11 w-full items-center justify-between gap-2 border-2 border-paper/45 bg-ink px-3 text-left text-sm font-semibold text-paper transition-colors hover:border-mustard focus:border-mustard"
      : "flex min-h-11 w-full items-center justify-between gap-2 border-2 border-ink bg-card px-3 text-left text-sm font-semibold text-ink transition-colors hover:bg-mustard/25";

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <input type="hidden" name={name} value={value} />
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={buttonClass}
      >
        <span className="min-w-0 truncate">
          <span className="sr-only">{label}：</span>
          {current.label}
        </span>
        <span
          aria-hidden="true"
          className={`shrink-0 text-[10px] transition-transform ${open ? "rotate-180" : ""}`}
        >
          ▾
        </span>
      </button>

      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className={`absolute z-50 mt-2 max-h-64 overflow-y-auto border-2 border-ink bg-card text-ink shadow-hard ${
            compact
              ? `w-40 ${align === "right" ? "right-0" : "left-0"}`
              : "left-0 right-0"
          }`}
        >
          {allOptions.map((option, index) => {
            const selected = option.value === value;
            return (
              <li
                key={option.value || "all"}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={selected}
                onMouseDown={(event) => {
                  event.preventDefault();
                  commit(index);
                }}
                onMouseEnter={() => setActive(index)}
                className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 text-sm transition-colors ${
                  index === active ? "bg-mustard/40" : ""
                } ${selected ? "font-black text-brick" : "text-ink"}`}
              >
                <span>{option.label}</span>
                {selected ? <span aria-hidden="true">✓</span> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
