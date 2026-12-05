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
      className="mt-10 flex flex-col items-center justify-between gap-4 border-t-[2.5px] border-ink pt-6 text-sm sm:flex-row"
    >
      <p className="font-mono text-xs tracking-[0.12em] text-ink-muted">
        PAGE {String(page).padStart(2, "0")} /{" "}
        {String(totalPages).padStart(2, "0")}
      </p>
      <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
        {page > 1 ? (
          <Link href={previousHref} className="btn btn-ghost">
            ← 上一页
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="btn btn-ghost cursor-not-allowed opacity-40"
          >
            ← 上一页
          </span>
        )}
        {page < totalPages ? (
          <Link href={nextHref} className="btn btn-ink">
            下一页 →
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="btn btn-ghost cursor-not-allowed opacity-40"
          >
            下一页 →
          </span>
        )}
      </div>
    </nav>
  );
}
