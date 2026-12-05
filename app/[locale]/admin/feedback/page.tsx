import { count, desc, eq } from "drizzle-orm";
import { updateFeedbackStatusAction } from "@/lib/admin-actions";
import { LocaleLink } from "@/components/locale-link";
import { db } from "@/db";
import { feedback, users } from "@/db/schema";
import {
  feedbackStatusLabel,
  feedbackTypeLabel,
  type FeedbackStatus,
} from "@/lib/feedback";
import type { Locale } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";
import { displayUsername } from "@/lib/user-display";

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    eyebrow: "FEEDBACK / 反馈",
    title: "用户反馈",
    intro: "登录用户反馈自动关联账号；匿名反馈只保留内容与可选联系邮箱。",
    updated: "反馈状态已更新为「{status}」。",
    errorPrefix: "操作失败：",
    errorId: "反馈 ID 不合法",
    errorStatus: "反馈状态不合法",
    errorNotFound: "反馈不存在",
    filterLabel: "反馈状态筛选",
    all: "全部",
    pending: "待处理",
    processing: "处理中",
    resolved: "已处理",
    anonymous: "匿名反馈",
    email: "联系邮箱：",
    markProcessing: "标记处理中",
    markResolved: "标记已处理",
    reopen: "重新打开",
    handledAt: "处理于 {date}",
    handled: "已处理",
    empty: "当前筛选下没有反馈。",
  },
  "zh-tw": {
    eyebrow: "FEEDBACK / 回饋",
    title: "使用者回饋",
    intro: "登入使用者的回饋會自動關聯帳號；匿名回饋只保留內容與可選聯絡信箱。",
    updated: "回饋狀態已更新為「{status}」。",
    errorPrefix: "操作失敗：",
    errorId: "回饋 ID 不合法",
    errorStatus: "回饋狀態不合法",
    errorNotFound: "回饋不存在",
    filterLabel: "回饋狀態篩選",
    all: "全部",
    pending: "待處理",
    processing: "處理中",
    resolved: "已處理",
    anonymous: "匿名回饋",
    email: "聯絡信箱：",
    markProcessing: "標記為處理中",
    markResolved: "標記為已處理",
    reopen: "重新開啟",
    handledAt: "處理於 {date}",
    handled: "已處理",
    empty: "目前篩選下沒有回饋。",
  },
  en: {
    eyebrow: "FEEDBACK",
    title: "User feedback",
    intro:
      "Feedback from logged-in users is linked to their account; anonymous feedback keeps only the content and an optional contact email.",
    updated: "Feedback status updated to “{status}”.",
    errorPrefix: "Action failed: ",
    errorId: "Invalid feedback ID",
    errorStatus: "Invalid feedback status",
    errorNotFound: "Feedback not found",
    filterLabel: "Feedback status filter",
    all: "All",
    pending: "Pending",
    processing: "In progress",
    resolved: "Resolved",
    anonymous: "Anonymous feedback",
    email: "Contact email: ",
    markProcessing: "Mark in progress",
    markResolved: "Mark resolved",
    reopen: "Reopen",
    handledAt: "Handled at {date}",
    handled: "Handled",
    empty: "No feedback matches this filter.",
  },
} as const;

const INTL_LOCALE: Record<Locale, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  en: "en-US",
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function statusClass(status: string) {
  if (status === "pending") return "bg-mustard text-ink";
  if (status === "processing") return "bg-navy text-paper";
  return "bg-moss text-paper";
}

type Copy = (typeof COPY)[Locale];

function errorText(code: string, copy: Copy) {
  if (code === "id") return copy.errorId;
  if (code === "status") return copy.errorStatus;
  if (code === "notfound") return copy.errorNotFound;
  return code;
}

export default async function AdminFeedbackPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [search, locale] = await Promise.all([searchParams, getLocale()]);
  const copy = COPY[locale];
  const requested = readParam(search.status);
  const status =
    requested === "processing" ||
    requested === "resolved" ||
    requested === "all"
      ? requested
      : "pending";
  const updated = readParam(search.updated);
  const error = readParam(search.error);

  const [rows, statusCounts] = await Promise.all([
    db
      .select({
        id: feedback.id,
        type: feedback.type,
        content: feedback.content,
        contactEmail: feedback.contactEmail,
        status: feedback.status,
        createdAt: feedback.createdAt,
        handledAt: feedback.handledAt,
        username: users.username,
        deletedAt: users.deletedAt,
      })
      .from(feedback)
      .leftJoin(users, eq(feedback.userId, users.id))
      .where(status === "all" ? undefined : eq(feedback.status, status))
      .orderBy(desc(feedback.createdAt))
      .limit(200),
    db
      .select({ status: feedback.status, total: count() })
      .from(feedback)
      .groupBy(feedback.status),
  ]);

  const counts = new Map(
    statusCounts.map((row) => [row.status, Number(row.total)]),
  );
  const total = [...counts.values()].reduce((sum, value) => sum + value, 0);

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow text-brick">{copy.eyebrow}</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{copy.intro}</p>
      </div>

      {updated ? (
        <p role="status" className="notice notice-success">
          {format(copy.updated, {
            status: feedbackStatusLabel(updated, locale),
          })}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="notice notice-danger">
          {copy.errorPrefix}
          {errorText(error, copy)}
        </p>
      ) : null}

      <nav aria-label={copy.filterLabel} className="flex flex-wrap gap-2">
        {[
          ["pending", copy.pending],
          ["processing", copy.processing],
          ["resolved", copy.resolved],
          ["all", copy.all],
        ].map(([value, label]) => (
          <LocaleLink
            key={value}
            href={`/admin/feedback?status=${value}`}
            aria-current={status === value ? "page" : undefined}
            className={`inline-flex min-h-11 items-center border-2 border-ink px-3 text-sm font-bold ${
              status === value
                ? "bg-ink text-paper"
                : "bg-card text-ink hover:bg-mustard"
            }`}
          >
            {label}{" "}
            {value === "all"
              ? total
              : (counts.get(value as FeedbackStatus) ?? 0)}
          </LocaleLink>
        ))}
      </nav>

      {rows.length > 0 ? (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li
              key={row.id}
              className="border-2 border-ink bg-card p-4 shadow-hard-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${statusClass(
                      row.status,
                    )}`}
                  >
                    {feedbackStatusLabel(row.status, locale)}
                  </span>
                  <span className="border-2 border-ink bg-paper px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                    {feedbackTypeLabel(row.type, locale)}
                  </span>
                  <span className="font-mono text-[10px] text-ink-muted">
                    {formatDate(row.createdAt, locale)}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-ink-muted">
                  {row.username
                    ? displayUsername(row.username, row.deletedAt, locale)
                    : copy.anonymous}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-ink">
                {row.content}
              </p>

              {row.contactEmail ? (
                <p className="mt-2 break-all font-mono text-[10px] text-ink-muted">
                  {copy.email}
                  {row.contactEmail}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/25 pt-4">
                {row.status !== "processing" ? (
                  <form
                    action={updateFeedbackStatusAction.bind(null, row.id)}
                  >
                    <input type="hidden" name="status" value="processing" />
                    <button type="submit" className="btn btn-ghost">
                      {copy.markProcessing}
                    </button>
                  </form>
                ) : null}
                {row.status !== "resolved" ? (
                  <form action={updateFeedbackStatusAction.bind(null, row.id)}>
                    <input type="hidden" name="status" value="resolved" />
                    <button type="submit" className="btn btn-primary">
                      {copy.markResolved}
                    </button>
                  </form>
                ) : (
                  <span className="font-mono text-[10px] text-ink-muted">
                    {row.handledAt
                      ? format(copy.handledAt, {
                          date: formatDate(row.handledAt, locale),
                        })
                      : copy.handled}
                  </span>
                )}
                {row.status !== "pending" ? (
                  <form action={updateFeedbackStatusAction.bind(null, row.id)}>
                    <input type="hidden" name="status" value="pending" />
                    <button type="submit" className="btn btn-ghost">
                      {copy.reopen}
                    </button>
                  </form>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="notice notice-muted">{copy.empty}</p>
      )}
    </div>
  );
}
