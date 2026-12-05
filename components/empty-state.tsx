import Link from "next/link";

export function EmptyState({
  title,
  description,
  actionHref = "/",
  actionLabel = "回到首页",
  tone = "default",
}: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
  tone?: "default" | "search";
}) {
  return (
    <div className="relative border-[2.5px] border-dashed border-ink bg-card px-6 py-12 text-center shadow-hard-sm">
      <span
        aria-hidden="true"
        className="mx-auto flex h-14 w-14 -rotate-3 items-center justify-center border-2 border-ink bg-mustard font-serif text-2xl font-black text-ink shadow-hard-sm"
      >
        {tone === "search" ? "⌕" : "空"}
      </span>
      <h2 className="mt-5 font-serif text-2xl font-black text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-muted">
        {description}
      </p>
      <Link href={actionHref} className="btn btn-ink mt-6">
        {actionLabel}
      </Link>
    </div>
  );
}
