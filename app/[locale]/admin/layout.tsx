import { notFound, redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { LocaleLink } from "@/components/locale-link";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": {
    panelTitle: "管理后台",
    brand: "小时候",
    controlRoom: "CONTROL ROOM / 管理后台",
    overview: "后台概览",
    adminPrefix: "管理员：",
    backToSite: "返回站点 →",
  },
  "zh-tw": {
    panelTitle: "管理後台",
    brand: "小時候",
    controlRoom: "CONTROL ROOM / 管理後台",
    overview: "後台總覽",
    adminPrefix: "管理員：",
    backToSite: "返回網站 →",
  },
  en: {
    panelTitle: "Admin",
    brand: "Childhood",
    controlRoom: "CONTROL ROOM / ADMIN",
    overview: "Admin overview",
    adminPrefix: "Admin: ",
    backToSite: "Back to site →",
  },
} as const;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  const copy = COPY[locale];

  if (!user) {
    redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/admin`)}`);
  }
  if (user.role !== "admin") notFound();

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="on-dark border-b-[3px] border-ink bg-ink text-paper ink-texture">
        <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6">
          <h1 className="sr-only">{copy.panelTitle}</h1>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <LocaleLink
              href="/admin"
              className="flex min-h-11 items-center gap-3"
              aria-label={copy.overview}
            >
              <span className="inline-flex -rotate-2 items-center border-2 border-paper bg-brick px-2.5 py-1 font-serif text-lg font-black tracking-[0.16em] text-paper">
                {copy.brand}
              </span>
              <span className="font-mono text-[10px] font-bold tracking-[0.22em] text-mustard">
                {copy.controlRoom}
              </span>
            </LocaleLink>
            <div className="flex flex-wrap items-center gap-3 text-xs text-paper/75">
              <span className="font-mono">
                {copy.adminPrefix}
                <span className="text-paper">{user.username}</span>
              </span>
              <LocaleLink
                href="/"
                className="inline-flex min-h-11 items-center border-2 border-paper/35 px-3 font-bold text-paper/80 transition-colors hover:border-mustard hover:text-mustard"
              >
                {copy.backToSite}
              </LocaleLink>
            </div>
          </div>
          <AdminNav />
        </div>
      </header>

      <main id="main" className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
          {children}
        </div>
      </main>
    </div>
  );
}
