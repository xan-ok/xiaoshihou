import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { LocaleLink } from "@/components/locale-link";
import { MeEmpty, MeSectionHeading, meFormatDate, supplementStatus } from "@/components/me-section";
import { db } from "@/db";
import { items, supplements } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import { ACCOUNT_NAV } from "@/lib/account-nav";
import { ME_COPY, formatMe } from "@/lib/me-copy";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const meta = ME_COPY[locale].meta.supplements;
  return { title: meta.title, description: meta.description };
}

export default async function SupplementsPage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) return null;

  const copy = ME_COPY[locale];
  const navCopy = ACCOUNT_NAV[locale];
  const rows = await db
    .select({
      id: supplements.id,
      content: supplements.content,
      status: supplements.status,
      reviewedAt: supplements.reviewedAt,
      createdAt: supplements.createdAt,
      itemId: items.id,
      itemTitle: items.title,
    })
    .from(supplements)
    .innerJoin(items, eq(supplements.itemId, items.id))
    .where(eq(supplements.userId, user.id))
    .orderBy(desc(supplements.createdAt));

  return (
    <section id="my-supplements" aria-labelledby="my-supplements">
      <MeSectionHeading
        id="my-supplements"
        index="05"
        title={navCopy.supplements}
        count={formatMe(copy.common.count, { count: rows.length })}
      />

      {rows.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {rows.map((row) => {
            const status = supplementStatus(row.status, row.reviewedAt, copy);
            return (
              <li key={row.id} className="border-2 border-ink bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <LocaleLink
                    href={`/item/${row.itemId}#supplements`}
                    className="text-sm font-bold text-brick hover:underline"
                  >
                    {row.itemTitle}
                  </LocaleLink>
                  <span
                    className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${status.className}`}
                  >
                    {status.label}
                  </span>
                </div>
                <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-6 text-ink">
                  {row.content}
                </p>
                <p className="mt-2 font-mono text-[10px] text-ink-muted">
                  {meFormatDate(row.createdAt, locale)}
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <MeEmpty>{copy.supplements.empty}</MeEmpty>
      )}
    </section>
  );
}
