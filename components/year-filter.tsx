import { LocaleLink } from "@/components/locale-link";
import { DECADES } from "@/lib/categories";
import { getLocale } from "@/lib/i18n/server";
import { buildHref, type QueryRecord } from "@/lib/url";

const COPY = {
  "zh-cn": { label: "按年代筛选", all: "全部年代" },
  "zh-tw": { label: "依年代篩選", all: "全部年代" },
  en: { label: "Filter by decade", all: "All decades" },
} as const;

export async function YearFilter({
  basePath,
  query,
  selected,
}: {
  basePath: string;
  query: QueryRecord;
  selected?: number;
}) {
  const locale = await getLocale();
  const copy = COPY[locale];

  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      <div
        className="flex w-max min-w-full items-center gap-2"
        aria-label={copy.label}
      >
        <LocaleLink
          href={buildHref(basePath, query, { decade: undefined, page: undefined })}
          aria-current={!selected ? "true" : undefined}
          className={`chip shrink-0 ${!selected ? "chip-active" : ""}`}
        >
          {copy.all}
        </LocaleLink>
        {DECADES.map((decade) => {
          const active = selected === decade;
          return (
            <LocaleLink
              key={decade}
              href={buildHref(basePath, query, {
                decade: String(decade),
                page: undefined,
              })}
              aria-current={active ? "true" : undefined}
              className={`chip shrink-0 font-mono ${active ? "chip-active" : ""}`}
            >
              {decade}s
            </LocaleLink>
          );
        })}
      </div>
    </div>
  );
}
