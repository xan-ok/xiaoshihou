import Link from "next/link";
import { buildHref, type QueryRecord } from "@/lib/url";

export function Pagination({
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

  const previousHref = buildHref(basePath, query, {
    page: page > 2 ? String(page - 1) : undefined,
  });
  const nextHref = buildHref(basePath, query, {
    page: String(page + 1),
  });

  return (
    <nav
      aria-label="分页"
      className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-sm sm:flex-row"
    >
      <p className="text-ink-muted">
        第 {page} / {totalPages} 页
      </p>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link
            href={previousHref}
            className="inline-flex min-h-11 items-center rounded-lg border border-line bg-card px-4 text-ink transition-colors hover:border-brick hover:text-brick"
          >
            上一页
          </Link>
        ) : (
          <span className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-ink-muted/60">
            上一页
          </span>
        )}
        {page < totalPages ? (
          <Link
            href={nextHref}
            className="inline-flex min-h-11 items-center rounded-lg border border-line bg-card px-4 text-ink transition-colors hover:border-brick hover:text-brick"
          >
            下一页
          </Link>
        ) : (
          <span className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-ink-muted/60">
            下一页
          </span>
        )}
      </div>
    </nav>
  );
}
