import type { Metadata } from "next";
import { LocaleLink } from "@/components/locale-link";
import { MeEmpty, MeSectionHeading, meFormatDate, postStatusClass } from "@/components/me-section";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import { ACCOUNT_NAV } from "@/lib/account-nav";
import { ME_COPY, formatMe } from "@/lib/me-copy";
import { listUserPosts } from "@/lib/posts";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const meta = ME_COPY[locale].meta.posts;
  return { title: meta.title, description: meta.description };
}

export default async function MyPostsPage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) return null;

  const copy = ME_COPY[locale];
  const navCopy = ACCOUNT_NAV[locale];
  const postRows = await listUserPosts(user.id);
  const statusLabels: Record<string, string> = copy.posts.status;

  return (
    <section id="my-posts" aria-labelledby="my-posts">
      <MeSectionHeading
        id="my-posts"
        index="02"
        title={navCopy.posts}
        count={formatMe(copy.common.count, { count: postRows.length })}
      />

      {postRows.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {postRows.map((post) => (
            <li key={post.id} className="ledger-row">
              <div className="min-w-0 flex-1">
                {post.status === "visible" ? (
                  <LocaleLink
                    href={`/plaza/${post.id}`}
                    className="block truncate font-bold text-ink hover:text-brick"
                  >
                    {post.title}
                  </LocaleLink>
                ) : (
                  <span className="block truncate font-bold text-ink-muted">
                    {post.title}
                  </span>
                )}
                <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                  {formatMe(copy.posts.meta, {
                    date: meFormatDate(post.createdAt, locale),
                    views: post.viewCount,
                    likes: post.likeCount,
                    comments: post.commentCount,
                  })}
                </p>
              </div>
              <span
                className={`shrink-0 border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${postStatusClass(
                  post.status,
                )}`}
              >
                {statusLabels[post.status] ?? post.status}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <MeEmpty>
          {copy.posts.emptyPrefix}
          <LocaleLink
            href="/plaza/new"
            className="font-bold text-brick underline decoration-2 underline-offset-4"
          >
            {copy.posts.emptyLink}
          </LocaleLink>
          {copy.posts.emptySuffix}
        </MeEmpty>
      )}
    </section>
  );
}
