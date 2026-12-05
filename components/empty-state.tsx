import { LocaleLink } from "@/components/locale-link";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": { home: "回到首页", empty: "空", search: "⌕" },
  "zh-tw": { home: "回到首頁", empty: "空", search: "⌕" },
  en: { home: "Back home", empty: "∅", search: "⌕" },
} as const;

export async function EmptyState({
  title,
  description,
  actionHref = "/",
  actionLabel,
  tone = "default",
}: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
  tone?: "default" | "search";
}) {
  const locale = await getLocale();
  const copy = COPY[locale];

  return (
    <div className="relative border-[2.5px] border-dashed border-ink bg-card px-6 py-12 text-center shadow-hard-sm">
      <span
        aria-hidden="true"
        className="mx-auto flex h-14 w-14 -rotate-3 items-center justify-center border-2 border-ink bg-mustard font-serif text-2xl font-black text-ink shadow-hard-sm"
      >
        {tone === "search" ? copy.search : copy.empty}
      </span>
      <h2 className="mt-5 font-serif text-2xl font-black text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-muted">
        {description}
      </p>
      <LocaleLink href={actionHref} className="btn btn-ink mt-6">
        {actionLabel ?? copy.home}
      </LocaleLink>
    </div>
  );
}
