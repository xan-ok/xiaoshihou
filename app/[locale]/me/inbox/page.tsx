import type { Metadata } from "next";
import { LocaleLink } from "@/components/locale-link";
import {
  markAllMessagesReadAction,
  markAllNotificationsReadAction,
  markMessageReadAction,
  markNotificationReadAction,
  openNotificationAction,
} from "@/lib/me-actions";
import { MeEmpty, MeSectionHeading, meFormatDate } from "@/components/me-section";
import { deferAnalyticsEvent } from "@/lib/analytics/server";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";
import { ACCOUNT_NAV } from "@/lib/account-nav";
import { ME_COPY, formatMe } from "@/lib/me-copy";
import { countUnreadMessages, listUserMessages } from "@/lib/messages";
import {
  countUnreadNotifications,
  listUserNotifications,
} from "@/lib/notifications";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const meta = ME_COPY[locale].meta.inbox;
  return { title: meta.title, description: meta.description };
}

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ inbox?: string; tab?: string }>;
}) {
  const [user, search, locale] = await Promise.all([
    getSessionUser(),
    searchParams,
    getLocale(),
  ]);
  if (!user) return null;

  const copy = ME_COPY[locale];
  const navCopy = ACCOUNT_NAV[locale];
  const tab = search.tab === "system" ? "system" : "notifications";
  const [
    messages,
    notifications,
    messageUnread,
    notificationUnread,
  ] = await Promise.all([
    listUserMessages(user.id),
    listUserNotifications(user.id, locale),
    countUnreadMessages(user.id),
    countUnreadNotifications(user.id),
  ]);
  const totalCount = messages.length + notifications.length;
  const unreadCount =
    tab === "system" ? messageUnread : notificationUnread;
  const currentCount =
    tab === "system" ? messages.length : notifications.length;

  await deferAnalyticsEvent({
    name: "inbox_view",
    path: "/me/inbox",
    user,
    metadata: {
      impressions: tab === "notifications" ? notifications.length : 0,
      unread: notificationUnread,
    },
  });

  const tabClass = (active: boolean) =>
    `chip inline-flex items-center gap-1.5 ${active ? "chip-active" : ""}`;

  return (
    <section id="inbox-section" aria-labelledby="inbox">
      <MeSectionHeading
        id="inbox"
        index="INBOX"
        title={navCopy.inbox}
        count={formatMe(copy.common.count, { count: totalCount })}
      />

      <nav
        aria-label={copy.inbox.tabsAria}
        className="mt-4 flex flex-wrap gap-2"
      >
        <LocaleLink
          href="/me/inbox?tab=notifications"
          aria-current={tab === "notifications" ? "page" : undefined}
          className={tabClass(tab === "notifications")}
        >
          {copy.inbox.notifications}
          {notificationUnread > 0 ? (
            <span className="border-2 border-ink bg-mustard px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink">
              {notificationUnread > 99 ? "99+" : notificationUnread}
            </span>
          ) : null}
        </LocaleLink>
        <LocaleLink
          href="/me/inbox?tab=system"
          aria-current={tab === "system" ? "page" : undefined}
          className={tabClass(tab === "system")}
        >
          {copy.inbox.system}
          {messageUnread > 0 ? (
            <span className="border-2 border-ink bg-mustard px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink">
              {messageUnread > 99 ? "99+" : messageUnread}
            </span>
          ) : null}
        </LocaleLink>
      </nav>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-ink-muted">
          {tab === "system"
            ? formatMe(copy.inbox.inboxUnread, {
                unread: unreadCount,
                total: currentCount,
              })
            : formatMe(copy.inbox.notificationsUnread, {
                unread: unreadCount,
                total: currentCount,
              })}
        </p>
        {unreadCount > 0 ? (
          <form
            action={
              tab === "system"
                ? markAllMessagesReadAction
                : markAllNotificationsReadAction
            }
          >
            <button type="submit" className="btn btn-ghost">
              {copy.inbox.markAllRead}
            </button>
          </form>
        ) : null}
      </div>

      {search.inbox === "read" && tab === "system" ? (
        <p role="status" className="notice notice-success mt-3">
          {copy.inbox.readMarked}
        </p>
      ) : null}
      {search.inbox === "allread" ? (
        <p role="status" className="notice notice-success mt-3">
          {tab === "system"
            ? copy.inbox.allReadMarked
            : copy.inbox.allNotificationsRead}
        </p>
      ) : null}

      {tab === "system" ? (
        messages.length > 0 ? (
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
        )
      ) : notifications.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {notifications.map((notification) => (
            <li
              key={notification.id}
              className={`border-2 border-ink p-4 shadow-hard-sm ${
                notification.readAt ? "bg-card" : "bg-mustard/15"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${
                      notification.readAt
                        ? "bg-paper-deep text-ink-muted"
                        : "bg-brick text-paper"
                    }`}
                  >
                    {notification.readAt
                      ? copy.inbox.read
                      : copy.inbox.unread}
                  </span>
                  <span className="border-2 border-ink bg-paper px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                    {notification.typeLabel}
                  </span>
                  <span className="font-mono text-[10px] text-ink-muted">
                    {meFormatDate(notification.createdAt, locale)}
                  </span>
                </div>
                {!notification.readAt ? (
                  <form
                    action={markNotificationReadAction.bind(
                      null,
                      notification.id,
                    )}
                  >
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-[11px] font-bold text-ink-muted hover:bg-mustard hover:text-ink"
                    >
                      {copy.inbox.markRead}
                    </button>
                  </form>
                ) : null}
              </div>
              <form
                action={openNotificationAction.bind(null, notification.id)}
              >
                <button
                  type="submit"
                  className="mt-2 block w-full text-left font-serif text-lg font-black leading-7 text-ink hover:text-brick hover:underline decoration-2 underline-offset-4"
                >
                  {notification.text}
                </button>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <MeEmpty>{copy.inbox.notificationsEmpty}</MeEmpty>
      )}
    </section>
  );
}
