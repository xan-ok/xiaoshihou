import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";

const NAV = [
  { href: "/admin", label: "概览" },
  { href: "/admin/items", label: "条目" },
  { href: "/admin/comments", label: "评论" },
  { href: "/admin/supplements", label: "补充审核" },
  { href: "/admin/users", label: "用户" },
  { href: "/admin/settings", label: "账号" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") notFound();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-xs tracking-[0.2em] text-ink-muted">ADMIN</p>
          <h1 className="mt-1 font-serif text-3xl text-ink">管理后台</h1>
        </div>
        <p className="text-sm text-ink-muted">
          管理员：{user.username}
        </p>
      </div>
      <nav
        aria-label="后台导航"
        className="mt-4 flex flex-wrap gap-2 border-b border-line pb-4 text-sm"
      >
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="inline-flex min-h-10 items-center rounded-full border border-line bg-card px-4 text-ink-muted transition-colors hover:border-brick/40 hover:text-brick"
          >
            {item.label}
          </Link>
        ))}
        <Link
          href="/"
          className="ml-auto inline-flex min-h-10 items-center px-2 text-ink-muted transition-colors hover:text-brick"
        >
          返回站点
        </Link>
      </nav>
      <div className="mt-6">{children}</div>
    </div>
  );
}
