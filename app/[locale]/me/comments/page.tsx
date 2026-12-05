import type { Metadata } from "next";
import { and, desc, eq, ne } from "drizzle-orm";
import { LocaleLink } from "@/components/locale-link";
import { MeEmpty, MeSectionHeading, meFormatDate } from "@/components/me-section";
import { db } from "@/db";
import { comments, items } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import { ACCOUNT_NAV } from "@/lib/account-nav";
import { ME_COPY, formatMe } from "@/lib/me-copy";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const meta = ME_COPY[locale].meta.comments;
  return { title: meta.title, description: meta.description };
}

export default async function CommentsPage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) return null;

  const copy = ME_COPY[locale];
  const navCopy = ACCOUNT_NAV[locale];
  const rows = await db
    .select({
      id: comments.id,
      content: comments.content,
      status: comments.status,
      createdAt: comments.createdAt,
      itemId: items.id,
      itemTitle: items.title,
    })
    .from(comments)
    .innerJoin(items, eq(comments.itemId, items.id))
    .where(and(eq(comments.userId, user.id), ne(comments.status, "deleted")))
    .orderBy(desc(comments.createdAt));

  return (
    <section id="my-comments" aria-labelledby="my-comments">
      <MeSectionHeading
        id="my-comments"
        index="06"
        title={navCopy.comments}
        count={formatMe(copy.common.count, { count: rows.length })}
      />

      {rows.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {rows.map((row) => (
            <li key={row.id} className="border-2 border-ink bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <LocaleLink
                  href={`/item/${row.itemId}#comments`}
                  className="text-sm font-bold text-brick hover:underline"
                >
                  {row.itemTitle}
                </LocaleLink>
                <span className="font-mono text-[10px] text-ink-muted">
                  {row.status === "hidden"
                    ? copy.comments.hidden
                    : copy.comments.normal}{" "}
                  · {meFormatDate(row.createdAt, locale)}
                </span>
              </div>
              <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-6 text-ink">
                {row.content || copy.comments.imageComment}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <MeEmpty>{copy.comments.empty}</MeEmpty>
      )}
    </section>
  );
}
