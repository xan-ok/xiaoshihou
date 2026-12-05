import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { updateFeedbackStatusAction } from "@/app/admin/actions";
import { db } from "@/db";
import { feedback, users } from "@/db/schema";
import {
  feedbackStatusLabel,
  feedbackTypeLabel,
  type FeedbackStatus,
} from "@/lib/feedback";

export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  pending: "待处理",
  processing: "处理中",
  resolved: "已处理",
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function statusClass(status: string) {
  if (status === "pending") return "bg-mustard text-ink";
  if (status === "processing") return "bg-navy text-paper";
  return "bg-moss text-paper";
}

export default async function AdminFeedbackPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const search = await searchParams;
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
        <p className="eyebrow text-brick">FEEDBACK / 反馈</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">
          用户反馈
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          登录用户反馈自动关联账号；匿名反馈只保留内容与可选联系邮箱。
        </p>
      </div>

      {updated ? (
        <p role="status" className="notice notice-success">
          反馈状态已更新为「{STATUS_LABELS[updated] ?? updated}」。
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="notice notice-danger">
          操作失败：{error}
        </p>
      ) : null}

      <nav aria-label="反馈状态筛选" className="flex flex-wrap gap-2">
        {[
          ["pending", "待处理"],
          ["processing", "处理中"],
          ["resolved", "已处理"],
          ["all", "全部"],
        ].map(([value, label]) => (
          <Link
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
          </Link>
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
                    {feedbackStatusLabel(row.status)}
                  </span>
                  <span className="border-2 border-ink bg-paper px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                    {feedbackTypeLabel(row.type)}
                  </span>
                  <span className="font-mono text-[10px] text-ink-muted">
                    {formatDate(row.createdAt)}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-ink-muted">
                  {row.deletedAt
                    ? "已注销用户"
                    : (row.username ?? "匿名反馈")}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-ink">
                {row.content}
              </p>

              {row.contactEmail ? (
                <p className="mt-2 break-all font-mono text-[10px] text-ink-muted">
                  联系邮箱：{row.contactEmail}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/25 pt-4">
                {row.status !== "processing" ? (
                  <form
                    action={updateFeedbackStatusAction.bind(null, row.id)}
                  >
                    <input type="hidden" name="status" value="processing" />
                    <button type="submit" className="btn btn-ghost">
                      标记处理中
                    </button>
                  </form>
                ) : null}
                {row.status !== "resolved" ? (
                  <form action={updateFeedbackStatusAction.bind(null, row.id)}>
                    <input type="hidden" name="status" value="resolved" />
                    <button type="submit" className="btn btn-primary">
                      标记已处理
                    </button>
                  </form>
                ) : (
                  <span className="font-mono text-[10px] text-ink-muted">
                    {row.handledAt
                      ? `处理于 ${formatDate(row.handledAt)}`
                      : "已处理"}
                  </span>
                )}
                {row.status !== "pending" ? (
                  <form action={updateFeedbackStatusAction.bind(null, row.id)}>
                    <input type="hidden" name="status" value="pending" />
                    <button type="submit" className="btn btn-ghost">
                      重新打开
                    </button>
                  </form>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="notice notice-muted">当前筛选下没有反馈。</p>
      )}
    </div>
  );
}
