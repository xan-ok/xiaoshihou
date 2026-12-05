"use client";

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

  function handleChange(next: Locale) {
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

  const dark = variant === "dark";

  return (
    <label
      className={`inline-flex min-h-11 items-center gap-1.5 border-2 px-2 font-mono text-[10px] font-bold tracking-[0.08em] ${
        dark
          ? "border-paper/40 bg-transparent text-paper/80"
          : "border-ink bg-card text-ink"
      }`}
      title={copy.hint}
    >
      <span className="sr-only">{copy.label}</span>
      <span aria-hidden="true" className={dark ? "text-paper/55" : "text-ink-muted"}>
        {LOCALE_SHORT[locale]}
      </span>
      <select
        aria-label={copy.label}
        value={locale}
        onChange={(event) => handleChange(event.target.value as Locale)}
        className={`cursor-pointer border-0 bg-transparent p-0 pr-4 font-mono text-[10px] font-bold focus:outline-none focus:ring-2 ${
          dark
            ? "text-paper focus:ring-mustard"
            : "text-ink focus:ring-brick"
        }`}
      >
        {LOCALES.map((value) => (
          <option key={value} value={value} className="bg-paper text-ink">
            {LOCALE_NAMES[value]}
          </option>
        ))}
      </select>
    </label>
  );
}
