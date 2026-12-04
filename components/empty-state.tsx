import Link from "next/link";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-card/60 px-6 py-14 text-center">
      <h2 className="font-serif text-xl text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-muted">
        {description}
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-brick px-5 text-sm font-medium text-white transition-colors hover:bg-brick-deep"
      >
        回到首页
      </Link>
    </div>
  );
}
