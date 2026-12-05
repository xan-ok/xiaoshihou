import type { Locale } from "@/lib/i18n/config";
import type { MeCopy } from "@/lib/me-copy";

const INTL_LOCALE: Record<Locale, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  en: "en-US",
};

export function meFormatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "medium",
  }).format(date);
}

export function itemStatusClass(status: string) {
  if (status === "published") return "bg-moss text-paper";
  if (status === "offline") return "bg-brick text-paper";
  if (status === "pending") return "bg-mustard text-ink";
  return "bg-paper-deep text-ink-muted";
}

export function postStatusClass(status: string) {
  if (status === "visible") return "bg-moss text-paper";
  if (status === "hidden") return "bg-mustard text-ink";
  return "bg-brick text-paper";
}

export function supplementStatus(
  status: string,
  reviewedAt: Date | null,
  copy: MeCopy,
) {
  if (status === "visible") {
    return { label: copy.supplements.approved, className: "bg-moss text-paper" };
  }
  if (!reviewedAt) {
    return {
      label: copy.supplements.pending,
      className: "bg-mustard text-ink",
    };
  }
  return {
    label: copy.supplements.rejected,
    className: "bg-paper-deep text-ink-muted",
  };
}

export function MeSectionHeading({
  id,
  index,
  title,
  count,
}: {
  id: string;
  index: string;
  title: string;
  count: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
      <h2 id={id} className="flex items-baseline gap-2.5">
        <span className="font-mono text-xs font-black text-brick">{index}</span>
        <span className="font-serif text-2xl font-black text-ink">{title}</span>
      </h2>
      <span className="border-2 border-ink bg-card px-2 py-0.5 font-mono text-[10px] font-bold">
        {count}
      </span>
    </div>
  );
}

export function MeEmpty({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 border-2 border-dashed border-ink bg-card/60 p-5 text-sm text-ink-muted">
      {children}
    </p>
  );
}
