import { SiteFooter } from "@/components/site-footer";
import { getLocale } from "@/lib/i18n/server";

type SkeletonVariant = "listing" | "detail" | "form" | "admin" | "profile";

const COPY = {
  "zh-cn": { loading: "内容加载中", loadingText: "内容加载中…" },
  "zh-tw": { loading: "內容載入中", loadingText: "內容載入中…" },
  en: { loading: "Loading content", loadingText: "Loading content…" },
} as const;

function Bar({ className = "" }: { className?: string }) {
  return <span className={`skeleton-bar block ${className}`} />;
}

function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="border-b-[3px] border-ink bg-paper/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Bar className="h-10 w-28 border-2 border-ink" />
          <div className="flex gap-2">
            <Bar className="h-9 w-14" />
            <Bar className="h-9 w-14" />
            <Bar className="h-9 w-20" />
          </div>
        </div>
      </div>
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

export async function PageSkeleton({
  variant = "listing",
}: {
  variant?: SkeletonVariant;
}) {
  const locale = await getLocale();
  const copy = COPY[locale];

  if (variant === "admin") {
    return (
      <div className="space-y-5" role="status" aria-label={copy.loading}>
        <span className="sr-only">{copy.loadingText}</span>
        <Bar className="h-8 w-52" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="h-28 border-2 border-ink bg-card shadow-hard-sm"
            >
              <Bar className="h-full w-full" />
            </div>
          ))}
        </div>
        <div className="h-64 border-2 border-ink bg-card shadow-hard-sm">
          <Bar className="h-full w-full" />
        </div>
      </div>
    );
  }

  if (variant === "detail") {
    return (
      <PublicShell>
        <div
          className="mx-auto max-w-5xl px-4 py-10 sm:px-6"
          role="status"
          aria-label={copy.loading}
        >
          <span className="sr-only">{copy.loadingText}</span>
          <Bar className="h-4 w-40" />
          <div className="mt-6 grid gap-8 lg:grid-cols-[5fr_6fr]">
            <div className="aspect-[4/3] border-[2.5px] border-ink bg-card shadow-hard">
              <Bar className="h-full w-full" />
            </div>
            <div className="space-y-4">
              <Bar className="h-8 w-24" />
              <Bar className="h-12 w-4/5" />
              <Bar className="h-5 w-full" />
              <Bar className="h-5 w-3/4" />
              <div className="flex gap-2 pt-2">
                <Bar className="h-10 w-20" />
                <Bar className="h-10 w-20" />
                <Bar className="h-10 w-20" />
              </div>
            </div>
          </div>
          <div className="mt-10 space-y-3">
            <Bar className="h-8 w-40" />
            <div className="h-40 border-2 border-ink bg-card shadow-hard-sm">
              <Bar className="h-full w-full" />
            </div>
          </div>
        </div>
      </PublicShell>
    );
  }

  if (variant === "form") {
    return (
      <PublicShell>
        <div
          className="mx-auto w-full max-w-md px-4 py-12 sm:px-6"
          role="status"
          aria-label={copy.loading}
        >
          <span className="sr-only">{copy.loadingText}</span>
          <div className="border-[2.5px] border-ink bg-card shadow-hard-lg">
            <Bar className="h-12 w-full bg-brick/70" />
            <div className="space-y-4 p-6 sm:p-8">
              <Bar className="h-9 w-32" />
              <Bar className="h-4 w-3/4" />
              <Bar className="h-11 w-full" />
              <Bar className="h-11 w-full" />
              <Bar className="h-11 w-full" />
            </div>
          </div>
        </div>
      </PublicShell>
    );
  }

  if (variant === "profile") {
    return (
      <PublicShell>
        <div
          className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6"
          role="status"
          aria-label={copy.loading}
        >
          <span className="sr-only">{copy.loadingText}</span>
          <div className="border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-7">
            <div className="flex items-center gap-4">
              <Bar className="h-[88px] w-[88px] rounded-full" />
              <div className="flex-1 space-y-2">
                <Bar className="h-8 w-36" />
                <Bar className="h-4 w-48" />
              </div>
            </div>
            <Bar className="mt-5 h-20 w-full" />
          </div>
          {[0, 1, 2].map((index) => (
            <div key={index} className="space-y-3">
              <Bar className="h-7 w-32" />
              <Bar className="h-16 w-full border-2 border-ink" />
              <Bar className="h-16 w-full border-2 border-ink" />
            </div>
          ))}
        </div>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <div
        className="mx-auto max-w-6xl px-4 py-10 sm:px-6"
        role="status"
        aria-label={copy.loading}
      >
        <span className="sr-only">{copy.loadingText}</span>
        <div className="h-28 border-[2.5px] border-ink bg-ink shadow-hard">
          <Bar className="h-full w-full bg-paper/20" />
        </div>
        <div className="mt-8 space-y-3">
          <Bar className="h-10 w-56" />
          <Bar className="h-5 w-80 max-w-full" />
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
            <div
              key={index}
              className="border-[2.5px] border-ink bg-card shadow-hard-sm"
            >
              <Bar className="aspect-[4/3] w-full" />
              <div className="space-y-2 p-4">
                <Bar className="h-5 w-3/4" />
                <Bar className="h-4 w-full" />
                <Bar className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
