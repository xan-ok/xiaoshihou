import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { getSessionUser } from "@/lib/auth/session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") notFound();

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="on-dark border-b-[3px] border-ink bg-ink text-paper ink-texture">
        <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6">
          <h1 className="sr-only">管理后台</h1>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/admin"
              className="flex min-h-11 items-center gap-3"
              aria-label="后台概览"
            >
              <span className="inline-flex -rotate-2 items-center border-2 border-paper bg-brick px-2.5 py-1 font-serif text-lg font-black tracking-[0.16em] text-paper">
                小时候
              </span>
              <span className="font-mono text-[10px] font-bold tracking-[0.22em] text-mustard">
                CONTROL ROOM / 管理后台
              </span>
            </Link>
            <div className="flex flex-wrap items-center gap-3 text-xs text-paper/75">
              <span className="font-mono">
                管理员：<span className="text-paper">{user.username}</span>
              </span>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center border-2 border-paper/35 px-3 font-bold text-paper/80 transition-colors hover:border-mustard hover:text-mustard"
              >
                返回站点 →
              </Link>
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
