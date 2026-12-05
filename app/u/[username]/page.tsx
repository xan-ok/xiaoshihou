import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ItemCard } from "@/components/item-card";
import { ReportForm } from "@/components/report-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { BadgeList, LevelProgressCard } from "@/components/user-badges";
import { getSessionUser } from "@/lib/auth/session";
import { listItems } from "@/lib/items";
import { getPublicProfile } from "@/lib/public-users";

export const dynamic = "force-dynamic";

type PublicUserPageProps = {
  params: Promise<{ username: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
  }).format(date);
}

export async function generateMetadata({
  params,
}: PublicUserPageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) return { title: "用户主页 · 小时候" };

  return {
    title: `${profile.username} 的公开主页 · 小时候`,
    description:
      profile.bio?.replace(/\s+/g, " ").slice(0, 120) ||
      `${profile.username} 在小时候留下的旧物与补充。`,
  };
}

export default async function PublicUserPage({
  params,
  searchParams,
}: PublicUserPageProps) {
  const { username } = await params;
  const search = await searchParams;
  await connection();

  const profile = await getPublicProfile(username);
  if (!profile) notFound();

  const user = await getSessionUser();

  const itemData = await listItems({
    createdBy: profile.id,
    pageSize: 50,
    sort: "latest",
  });

  const reportNotice = readParam(search.report);
  const reportError = readParam(search.reportError);

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
          <nav
            aria-label="面包屑"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted"
          >
            <Link
              href="/"
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              首页
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">用户主页</span>
          </nav>

          {reportNotice === "ok" ? (
            <p role="status" className="notice notice-success mt-4">
              举报已提交，管理员会尽快处理。
            </p>
          ) : null}
          {reportError ? (
            <p role="alert" className="notice notice-danger mt-4">
              {reportError}
            </p>
          ) : null}

          <section className="border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-7">
            <div className="flex flex-wrap items-start gap-4 sm:gap-6">
              <span className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-[2.5px] border-ink bg-mustard font-serif text-4xl font-black text-ink shadow-hard-sm">
                {profile.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatarUrl}
                    alt={`${profile.username} 的头像`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  profile.username.trim().slice(0, 1).toUpperCase() || "小"
                )}
              </span>

              <div className="min-w-0 flex-1">
                <span className="stamp text-ink-muted">PUBLIC ARCHIVE</span>
                <h1 className="mt-2 break-words font-serif text-3xl font-black text-ink sm:text-4xl">
                  {profile.username}
                </h1>
                <p className="mt-1 font-mono text-[10px] font-bold tracking-[0.1em] text-ink-muted">
                  加入于 {formatDate(profile.joinedAt)}
                </p>
                <div className="mt-4">
                  <BadgeList
                    decadeTag={profile.decadeTag}
                    approvedCount={profile.approvedCount}
                  />
                </div>
              </div>

              <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:min-w-52">
                <div className="border-2 border-ink bg-paper px-3 py-2 text-center">
                  <p className="font-serif text-2xl font-black text-ink">
                    {profile.approvedCount}
                  </p>
                  <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-ink-muted">
                    过审投稿
                  </p>
                </div>
                <div className="border-2 border-ink bg-paper px-3 py-2 text-center">
                  <p className="font-serif text-2xl font-black text-ink">
                    {profile.supplementCount}
                  </p>
                  <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-ink-muted">
                    公开补充
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 border-t-2 border-dashed border-ink/30 pt-4">
              <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
                个人介绍 / BIO
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink">
                {profile.bio || "这个人还没有留下自我介绍。"}
              </p>
            </div>

            {user && user.id !== profile.id ? (
              <ReportForm
                targetType="user"
                targetId={profile.id}
                next={`/u/${encodeURIComponent(profile.username)}`}
                className="mt-4"
              />
            ) : null}
          </section>

          <LevelProgressCard approvedCount={profile.approvedCount} />

          <section aria-labelledby="public-items">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
              <h2
                id="public-items"
                className="font-serif text-2xl font-black text-ink sm:text-3xl"
              >
                收录的旧物
              </h2>
              <span className="border-2 border-ink bg-card px-2 py-0.5 font-mono text-[10px] font-bold">
                {itemData.pagination.total} 件
              </span>
            </div>
            {itemData.items.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {itemData.items.map((item, index) => (
                  <ItemCard key={item.id} item={item} index={index} />
                ))}
              </div>
            ) : (
              <p className="mt-4 border-2 border-dashed border-ink bg-card/60 p-5 text-sm text-ink-muted">
                还没有公开收录的旧物。
              </p>
            )}
          </section>

          <section aria-labelledby="public-supplements">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
              <h2
                id="public-supplements"
                className="font-serif text-2xl font-black text-ink sm:text-3xl"
              >
                留下的补充
              </h2>
              <span className="border-2 border-ink bg-card px-2 py-0.5 font-mono text-[10px] font-bold">
                {profile.supplements.length} 条
              </span>
            </div>
            {profile.supplements.length > 0 ? (
              <ol className="mt-4 space-y-3">
                {profile.supplements.map((supplement) => (
                  <li
                    key={supplement.id}
                    className="border-2 border-ink bg-card p-4 shadow-hard-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/20 pb-2">
                      <Link
                        href={`/item/${supplement.itemId}#supplements`}
                        className="text-sm font-bold text-brick hover:underline"
                      >
                        {supplement.itemTitle}
                      </Link>
                      <time
                        dateTime={supplement.createdAt.toISOString()}
                        className="font-mono text-[10px] text-ink-muted"
                      >
                        {formatDate(supplement.createdAt)}
                      </time>
                    </div>
                    <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-6 text-ink">
                      {supplement.content}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 border-2 border-dashed border-ink bg-card/60 p-5 text-sm text-ink-muted">
                还没有公开的补充。
              </p>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
