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
    <div className="flex flex-wrap items-center gap-2" aria-label="按年代筛选">
      <Link
        href={buildHref(basePath, query, { decade: undefined, page: undefined })}
        className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm transition-colors ${
          selected
            ? "border-line bg-card text-ink-muted hover:border-brick hover:text-brick"
            : "border-brick bg-brick text-white"
        }`}
      >
        全部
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
            className={`inline-flex min-h-11 items-center rounded-full border px-4 font-mono text-sm transition-colors ${
              active
                ? "border-brick bg-brick text-white"
                : "border-line bg-card text-ink-muted hover:border-brick hover:text-brick"
            }`}
          >
            {decade}s
          </Link>
        );
      })}
    </div>
  );
}
