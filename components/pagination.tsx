import { LocaleLink } from "@/components/locale-link";
import { getLocale } from "@/lib/i18n/server";
import { buildHref, type QueryRecord } from "@/lib/url";

const COPY = {
  "zh-cn": { nav: "分页", previous: "← 上一页", next: "下一页 →" },
  "zh-tw": { nav: "分頁", previous: "← 上一頁", next: "下一頁 →" },
  en: { nav: "Pagination", previous: "← Previous", next: "Next →" },
} as const;

export async function Pagination({
  page,
  totalPages,
  basePath,
  query,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  query: QueryRecord;
}) {
  if (totalPages <= 1) return null;

  const locale = await getLocale();
  const copy = COPY[locale];

  const previousHref = buildHref(basePath, query, {
    page: page > 2 ? String(page - 1) : undefined,
  });
  const nextHref = buildHref(basePath, query, {
    page: String(page + 1),
  });

  return (
    <nav
      aria-label={copy.nav}
      className="mt-10 flex flex-col items-center justify-between gap-4 border-t-[2.5px] border-ink pt-6 text-sm sm:flex-row"
    >
      <p className="font-mono text-xs tracking-[0.12em] text-ink-muted">
        PAGE {String(page).padStart(2, "0")} /{" "}
        {String(totalPages).padStart(2, "0")}
      </p>
      <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
        {page > 1 ? (
          <LocaleLink href={previousHref} className="btn btn-ghost">
            {copy.previous}
          </LocaleLink>
        ) : (
          <span
            aria-disabled="true"
            className="btn btn-ghost cursor-not-allowed opacity-40"
          >
            {copy.previous}
          </span>
        )}
        {page < totalPages ? (
          <LocaleLink href={nextHref} className="btn btn-ink">
            {copy.next}
          </LocaleLink>
        ) : (
          <span
            aria-disabled="true"
            className="btn btn-ghost cursor-not-allowed opacity-40"
          >
            {copy.next}
          </span>
        )}
      </div>
    </nav>
  );
}
