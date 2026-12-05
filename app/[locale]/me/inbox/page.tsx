import type { Metadata } from "next";
import { markAllMessagesReadAction, markMessageReadAction } from "@/lib/me-actions";
import { MeEmpty, MeSectionHeading, meFormatDate } from "@/components/me-section";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import { ACCOUNT_NAV } from "@/lib/account-nav";
import { ME_COPY, formatMe } from "@/lib/me-copy";
import { countUnreadMessages, listUserMessages } from "@/lib/messages";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const meta = ME_COPY[locale].meta.inbox;
  return { title: meta.title, description: meta.description };
}

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ inbox?: string }>;
}) {
  const [user, search, locale] = await Promise.all([
    getSessionUser(),
    searchParams,
    getLocale(),
  ]);
  if (!user) return null;

  const copy = ME_COPY[locale];
  const navCopy = ACCOUNT_NAV[locale];
  const [messages, unreadCount] = await Promise.all([
    listUserMessages(user.id),
    countUnreadMessages(user.id),
  ]);

  return (
    <section id="inbox-section" aria-labelledby="inbox">
      <MeSectionHeading
        id="inbox"
        index="INBOX"
        title={navCopy.inbox}
        count={formatMe(copy.common.count, { count: messages.length })}
      />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-ink-muted">
          {formatMe(copy.inbox.inboxUnread, {
            unread: unreadCount,
            total: messages.length,
          })}
        </p>
        {unreadCount > 0 ? (
          <form action={markAllMessagesReadAction}>
            <button type="submit" className="btn btn-ghost">
              {copy.inbox.markAllRead}
            </button>
          </form>
        ) : null}
      </div>

      {search.inbox === "read" ? (
        <p role="status" className="notice notice-success mt-3">
          {copy.inbox.readMarked}
        </p>
      ) : null}
      {search.inbox === "allread" ? (
        <p role="status" className="notice notice-success mt-3">
          {copy.inbox.allReadMarked}
        </p>
      ) : null}

      {messages.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {messages.map((message) => (
            <li
              key={message.id}
              className={`border-2 border-ink p-4 shadow-hard-sm ${
                message.readAt ? "bg-card" : "bg-mustard/15"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${
                      message.readAt
                        ? "bg-paper-deep text-ink-muted"
                        : "bg-brick text-paper"
                    }`}
                  >
                    {message.readAt ? copy.inbox.read : copy.inbox.unread}
                  </span>
                  {message.isBroadcast ? (
                    <span className="border-2 border-ink bg-paper px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                      {copy.inbox.broadcast}
                    </span>
                  ) : null}
                  <span className="font-mono text-[10px] text-ink-muted">
                    {meFormatDate(message.createdAt, locale)}
                  </span>
                </div>
                {!message.readAt ? (
                  <form action={markMessageReadAction.bind(null, message.id)}>
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-[11px] font-bold text-ink-muted hover:bg-mustard hover:text-ink"
                    >
                      {copy.inbox.markRead}
                    </button>
                  </form>
                ) : null}
              </div>
              <h3 className="mt-2 font-serif text-lg font-black text-ink">
                {message.title}
              </h3>
              <p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink-muted">
                {message.content}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <MeEmpty>{copy.inbox.empty}</MeEmpty>
      )}
    </section>
  );
}
