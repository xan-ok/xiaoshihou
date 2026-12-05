import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { LocaleLink } from "@/components/locale-link";
import { ItemCard } from "@/components/item-card";
import { ReportForm } from "@/components/report-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { BadgeList, LevelProgressCard } from "@/components/user-badges";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import { listItems } from "@/lib/items";
import { getPublicProfile } from "@/lib/public-users";
import type { Locale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    metaFallback: "用户主页 · 小时候",
    metaTitle: "{name} 的公开主页 · 小时候",
    metaDescription: "{name} 在小时候留下的旧物与补充。",
    breadcrumb: "面包屑",
    home: "首页",
    profile: "用户主页",
    reportOk: "举报已提交，管理员会尽快处理。",
    avatarAlt: "{name} 的头像",
    joined: "加入于 {date}",
    approved: "过审投稿",
    supplement: "公开补充",
    bio: "个人介绍 / BIO",
    noBio: "这个人还没有留下自我介绍。",
    itemsTitle: "收录的旧物",
    itemsCount: "{count} 件",
    noItems: "还没有公开收录的旧物。",
    supplementsTitle: "留下的补充",
    supplementsCount: "{count} 条",
    noSupplements: "还没有公开的补充。",
  },
  "zh-tw": {
    metaFallback: "使用者主頁 · 小時候",
    metaTitle: "{name} 的公開主頁 · 小時候",
    metaDescription: "{name} 在小時候留下的舊物與補充。",
    breadcrumb: "麵包屑",
    home: "首頁",
    profile: "使用者主頁",
    reportOk: "檢舉已送出，管理員會盡快處理。",
    avatarAlt: "{name} 的頭像",
    joined: "加入於 {date}",
    approved: "過審投稿",
    supplement: "公開補充",
    bio: "個人介紹 / BIO",
    noBio: "這個人還沒有留下自我介紹。",
    itemsTitle: "收錄的舊物",
    itemsCount: "{count} 件",
    noItems: "還沒有公開收錄的舊物。",
    supplementsTitle: "留下的補充",
    supplementsCount: "{count} 條",
    noSupplements: "還沒有公開的補充。",
  },
  en: {
    metaFallback: "User profile · Childhood",
    metaTitle: "{name}'s public profile · Childhood",
    metaDescription: "Old objects and supplements {name} left at Childhood.",
    breadcrumb: "Breadcrumb",
    home: "Home",
    profile: "User profile",
    reportOk: "Report submitted. Admins will review it soon.",
    avatarAlt: "{name}'s avatar",
    joined: "Joined {date}",
    approved: "Approved",
    supplement: "Public supplements",
    bio: "BIO",
    noBio: "This person has not written a bio yet.",
    itemsTitle: "Archived objects",
    itemsCount: "{count} items",
    noItems: "No public objects archived yet.",
    supplementsTitle: "Supplements",
    supplementsCount: "{count} entries",
    noSupplements: "No public supplements yet.",
  },
} as const;

const INTL_LOCALE: Record<Locale, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  en: "en-US",
};

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "medium",
  }).format(date);
}

type PublicUserPageProps = {
  params: Promise<{ username: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
}: PublicUserPageProps): Promise<Metadata> {
  const { username } = await params;
  const locale = await getLocale();
  const copy = COPY[locale];
  const profile = await getPublicProfile(username, locale);
  if (!profile) return { title: copy.metaFallback };

  return {
    title: format(copy.metaTitle, { name: profile.username }),
    description:
      profile.bio?.replace(/\s+/g, " ").slice(0, 120) ||
      format(copy.metaDescription, { name: profile.username }),
  };
}

export default async function PublicUserPage({
  params,
  searchParams,
}: PublicUserPageProps) {
  const { username } = await params;
  const search = await searchParams;
  await connection();

  const locale = await getLocale();
  const copy = COPY[locale];
  const profile = await getPublicProfile(username, locale);
  if (!profile) notFound();

  const user = await getSessionUser();

  const itemData = await listItems({
    createdBy: profile.id,
    pageSize: 50,
    sort: "latest",
    locale,
  });

  const reportNotice = readParam(search.report);
  const reportError = readParam(search.reportError);

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
          <nav
            aria-label={copy.breadcrumb}
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold tracking-[0.12em] text-ink-muted"
          >
            <LocaleLink
              href="/"
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 hover:text-brick"
            >
              {copy.home}
            </LocaleLink>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{copy.profile}</span>
          </nav>

          {reportNotice === "ok" ? (
            <p role="status" className="notice notice-success mt-4">
              {copy.reportOk}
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
                    alt={format(copy.avatarAlt, { name: profile.username })}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  profile.username.trim().slice(0, 1).toUpperCase() ||
                  (locale === "en" ? "?" : "小")
                )}
              </span>

              <div className="min-w-0 flex-1">
                <span className="stamp text-ink-muted">PUBLIC ARCHIVE</span>
                <h1 className="mt-2 break-words font-serif text-3xl font-black text-ink sm:text-4xl">
                  {profile.username}
                </h1>
                <p className="mt-1 font-mono text-[10px] font-bold tracking-[0.1em] text-ink-muted">
                  {format(copy.joined, {
                    date: formatDate(profile.joinedAt, locale),
                  })}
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
                    {copy.approved}
                  </p>
                </div>
                <div className="border-2 border-ink bg-paper px-3 py-2 text-center">
                  <p className="font-serif text-2xl font-black text-ink">
                    {profile.supplementCount}
                  </p>
                  <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-ink-muted">
                    {copy.supplement}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 border-t-2 border-dashed border-ink/30 pt-4">
              <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
                {copy.bio}
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink">
                {profile.bio || copy.noBio}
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
                {copy.itemsTitle}
              </h2>
              <span className="border-2 border-ink bg-card px-2 py-0.5 font-mono text-[10px] font-bold">
                {format(copy.itemsCount, {
                  count: itemData.pagination.total,
                })}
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
                {copy.noItems}
              </p>
            )}
          </section>

          <section aria-labelledby="public-supplements">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
              <h2
                id="public-supplements"
                className="font-serif text-2xl font-black text-ink sm:text-3xl"
              >
                {copy.supplementsTitle}
              </h2>
              <span className="border-2 border-ink bg-card px-2 py-0.5 font-mono text-[10px] font-bold">
                {format(copy.supplementsCount, {
                  count: profile.supplements.length,
                })}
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
                      <LocaleLink
                        href={`/item/${supplement.itemId}#supplements`}
                        className="text-sm font-bold text-brick hover:underline"
                      >
                        {supplement.itemTitle}
                      </LocaleLink>
                      <time
                        dateTime={supplement.createdAt.toISOString()}
                        className="font-mono text-[10px] text-ink-muted"
                      >
                        {formatDate(supplement.createdAt, locale)}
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
                {copy.noSupplements}
              </p>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
