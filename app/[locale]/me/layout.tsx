import { LocaleLink } from "@/components/locale-link";
import { MeNav } from "@/components/me-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ACCOUNT_NAV, formatNav } from "@/lib/account-nav";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import { countUnreadMessages } from "@/lib/messages";
import { countUnreadNotifications } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export default async function MeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, locale] = await Promise.all([getSessionUser(), getLocale()]);
  const copy = ACCOUNT_NAV[locale];

  if (!user) {
    return (
      <>
        <SiteHeader />
        <main id="main" className="flex-1">
          <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
            <div className="border-[2.5px] border-ink bg-card p-8 text-center shadow-hard-lg">
              <span className="stamp text-brick">MEMBERS ONLY</span>
              <h1 className="mt-4 font-serif text-3xl font-black text-ink">
                {copy.guestTitle}
              </h1>
              <p className="mt-2 text-sm leading-6 text-ink-muted">
                {copy.guestBody}
              </p>
              <LocaleLink
                href={`/login?next=/${locale}/me`}
                className="btn btn-primary mt-6"
              >
                {copy.guestAction}
              </LocaleLink>
            </div>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  const [messageUnread, notificationUnread] = await Promise.all([
    countUnreadMessages(user.id),
    countUnreadNotifications(user.id),
  ]);
  const unreadCount = messageUnread + notificationUnread;

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-brick">{copy.meEyebrow}</p>
              <h1 className="mt-1.5 font-serif text-3xl font-black text-ink sm:text-4xl">
                {copy.meTitle}
              </h1>
            </div>
            <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-ink-muted">
              {formatNav(copy.signedIn, { name: user.username })}
            </p>
          </div>

          <div className="mt-5">
            <MeNav unreadCount={unreadCount} />
          </div>

          <div className="mt-8">{children}</div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
