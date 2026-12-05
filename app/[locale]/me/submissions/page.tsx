import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { LocaleLink } from "@/components/locale-link";
import { MeEmpty, MeSectionHeading, itemStatusClass, meFormatDate } from "@/components/me-section";
import { db } from "@/db";
import { items } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import { categoryChar, categoryLabel, type CategoryKey } from "@/lib/categories";
import { getLocale } from "@/lib/i18n/server";
import { ACCOUNT_NAV } from "@/lib/account-nav";
import { ME_COPY, formatMe } from "@/lib/me-copy";
import { publicImageUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const meta = ME_COPY[locale].meta.submissions;
  return { title: meta.title, description: meta.description };
}

export default async function SubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ submitted?: string }>;
}) {
  const [user, search, locale] = await Promise.all([
    getSessionUser(),
    searchParams,
    getLocale(),
  ]);
  if (!user) return null;

  const copy = ME_COPY[locale];
  const navCopy = ACCOUNT_NAV[locale];
  const itemRows = await db
    .select({
      id: items.id,
      title: items.title,
      category: items.category,
      status: items.status,
      coverImageKey: items.coverImageKey,
      createdAt: items.createdAt,
    })
    .from(items)
    .where(eq(items.createdBy, user.id))
    .orderBy(desc(items.createdAt));

  const statusLabels: Record<string, string> = copy.submissions.status;

  return (
    <section id="my-items" aria-labelledby="my-items">
      <MeSectionHeading
        id="my-items"
        index="01"
        title={navCopy.submissions}
        count={formatMe(copy.common.count, { count: itemRows.length })}
      />

      {search.submitted === "pending" ? (
        <p role="status" className="notice notice-muted mt-3">
          {copy.submissions.submittedPending}
        </p>
      ) : null}

      {itemRows.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {itemRows.map((item) => (
            <li key={item.id} className="ledger-row">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border-2 border-ink bg-[linear-gradient(135deg,#f7ebdd,#e5d3b3)]">
                {item.coverImageKey ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={publicImageUrl(item.coverImageKey)}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-serif text-xl font-black text-brick/70">
                    {categoryChar(item.category as CategoryKey, locale)}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <LocaleLink
                  href={`/item/${item.id}`}
                  className="block truncate font-bold text-ink hover:text-brick"
                >
                  {item.title}
                </LocaleLink>
                <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                  {categoryLabel(item.category as CategoryKey, locale)} ·{" "}
                  {meFormatDate(item.createdAt, locale)}
                </p>
              </div>
              <span
                className={`shrink-0 border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${itemStatusClass(
                  item.status,
                )}`}
              >
                {statusLabels[item.status] ?? item.status}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <MeEmpty>
          {copy.submissions.emptyPrefix}
          <LocaleLink
            href="/submit"
            className="font-bold text-brick underline decoration-2 underline-offset-4"
          >
            {copy.submissions.emptyLink}
          </LocaleLink>
          {copy.submissions.emptySuffix}
        </MeEmpty>
      )}
    </section>
  );
}
