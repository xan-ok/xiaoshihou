import type { Metadata } from "next";
import { FollowButton } from "@/components/follow-button";
import { LocaleLink } from "@/components/locale-link";
import { MeEmpty, MeSectionHeading, meFormatDate } from "@/components/me-section";
import { ACCOUNT_NAV } from "@/lib/account-nav";
import { getSessionUser } from "@/lib/auth/session";
import { listUserFollows } from "@/lib/follows";
import { getLocale } from "@/lib/i18n/server";
import { ME_COPY, formatMe } from "@/lib/me-copy";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const meta = ME_COPY[locale].meta.follows;
  return { title: meta.title, description: meta.description };
}

export default async function FollowsPage() {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  if (!user) return null;

  const copy = ME_COPY[locale];
  const navCopy = ACCOUNT_NAV[locale];
  const follows = await listUserFollows(user.id, locale);
  const loginHref = `/login?next=${encodeURIComponent(`/${locale}/me/follows`)}`;

  return (
    <section id="my-follows" aria-labelledby="my-follows">
      <MeSectionHeading
        id="my-follows"
        index="04"
        title={navCopy.follows}
        count={formatMe(copy.common.count, { count: follows.length })}
      />
      {follows.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {follows.map((follow) => (
            <li key={follow.id} className="ledger-row">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="shrink-0 border-2 border-ink bg-mustard px-2 py-0.5 text-[10px] font-bold text-ink">
                    {copy.follows.type[follow.targetType]}
                  </span>
                  {follow.href && follow.available ? (
                    <LocaleLink
                      href={follow.href}
                      className="truncate font-serif text-lg font-black text-ink hover:text-brick hover:underline decoration-2 underline-offset-4"
                    >
                      {follow.title}
                    </LocaleLink>
                  ) : (
                    <span className="truncate font-serif text-lg font-black text-ink-muted">
                      {follow.title}
                      <span className="ml-2 border-2 border-ink bg-paper-deep px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink-muted">
                        {copy.follows.unavailable}
                      </span>
                    </span>
                  )}
                </div>
                <p className="mt-1 font-mono text-[10px] text-ink-muted">
                  {follow.subtitle ? `${follow.subtitle} · ` : ""}
                  {formatMe(copy.follows.followedAt, {
                    date: meFormatDate(follow.createdAt, locale),
                  })}
                </p>
              </div>
              <FollowButton
                targetType={follow.targetType}
                targetKey={follow.targetKey}
                initialFollowing
                isLoggedIn
                loginHref={loginHref}
                followingLabel={copy.follows.cancel}
              />
            </li>
          ))}
        </ul>
      ) : (
        <MeEmpty>{copy.follows.empty}</MeEmpty>
      )}
    </section>
  );
}
