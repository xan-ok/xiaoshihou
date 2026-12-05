import Link from "next/link";
import { DECADES } from "@/lib/categories";
import { buildHref, type QueryRecord } from "@/lib/url";

export function YearFilter({
  basePath,
  query,
  selected,
}: {
  basePath: string;
  query: QueryRecord;
  selected?: number;
}) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      <div
        className="flex w-max min-w-full items-center gap-2"
        aria-label="按年代筛选"
      >
        <Link
          href={buildHref(basePath, query, { decade: undefined, page: undefined })}
          aria-current={!selected ? "true" : undefined}
          className={`chip shrink-0 ${!selected ? "chip-active" : ""}`}
        >
          全部年代
        </Link>
        {DECADES.map((decade) => {
          const active = selected === decade;
          return (
            <Link
              key={decade}
              href={buildHref(basePath, query, {
                decade: String(decade),
                page: undefined,
              })}
              aria-current={active ? "true" : undefined}
              className={`chip shrink-0 font-mono ${active ? "chip-active" : ""}`}
            >
              {decade}s
            </Link>
          );
        })}
      </div>
    </div>
  );
}
