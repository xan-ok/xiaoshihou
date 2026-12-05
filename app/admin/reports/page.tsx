import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { resolveReportAction } from "@/app/admin/actions";
import { db } from "@/db";
import { reports, users } from "@/db/schema";
import {
  loadReportTargets,
  REPORT_TARGET_LABELS,
  reportReasonLabel,
  reportTargetKey,
} from "@/lib/reports";

export const dynamic = "force-dynamic";

type AdminReportsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const STATUS_LABELS: Record<string, string> = {
  pending: "待处理",
  resolved: "已处置",
  dismissed: "已驳回",
};

const UPDATED_LABELS: Record<string, string> = {
  hide: "内容已隐藏",
  delete: "内容已删除",
  ban: "用户已封禁",
  dismissed: "举报已驳回",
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
  if (status === "resolved") return "bg-moss text-paper";
  return "bg-paper-deep text-ink-muted";
}

export default async function AdminReportsPage({
  searchParams,
}: AdminReportsPageProps) {
  const search = await searchParams;
  const requested = readParam(search.status);
  const status =
    requested === "resolved" || requested === "dismissed" || requested === "all"
      ? requested
      : "pending";
  const updated = readParam(search.updated);
  const error = readParam(search.error);

  const [rows, statusCounts] = await Promise.all([
    db
      .select({
        id: reports.id,
        targetType: reports.targetType,
        targetId: reports.targetId,
        reason: reports.reason,
        detail: reports.detail,
        status: reports.status,
        createdAt: reports.createdAt,
        resolvedAt: reports.resolvedAt,
        reporterUsername: users.username,
        reporterDeletedAt: users.deletedAt,
      })
      .from(reports)
      .innerJoin(users, eq(reports.reporterId, users.id))
      .where(status === "all" ? undefined : eq(reports.status, status))
      .orderBy(desc(reports.createdAt))
      .limit(200),
    db
      .select({ status: reports.status, total: count() })
      .from(reports)
      .groupBy(reports.status),
  ]);

  const counts = new Map(
    statusCounts.map((row) => [row.status, Number(row.total)]),
  );
  const total = [...counts.values()].reduce((sum, value) => sum + value, 0);
  const targets = await loadReportTargets(rows);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-[2.5px] border-ink pb-4">
        <div>
          <p className="eyebrow text-brick">REPORTS / 举报</p>
          <h2 className="mt-2 font-serif text-3xl font-black text-ink">
            举报处置
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            处理用户举报：隐藏或删除内容、封禁作者，或驳回举报。
          </p>
        </div>
      </div>

      {updated ? (
        <p role="status" className="notice notice-success">
          {UPDATED_LABELS[updated] ?? "举报状态已更新"}。
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="notice notice-danger">
          操作失败：{error}
        </p>
      ) : null}

      <nav aria-label="举报状态筛选" className="flex flex-wrap gap-2">
        {[
          ["pending", "待处理"],
          ["resolved", "已处置"],
          ["dismissed", "已驳回"],
          ["all", "全部"],
        ].map(([value, label]) => (
          <Link
            key={value}
            href={`/admin/reports?status=${value}`}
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
              : (counts.get(value as "pending" | "resolved" | "dismissed") ?? 0)}
          </Link>
        ))}
      </nav>

      {rows.length > 0 ? (
        <ul className="space-y-3">
          {rows.map((report) => {
            const target = targets.get(
              reportTargetKey(report.targetType, report.targetId),
            );
            const isUserTarget = report.targetType === "user";

            return (
              <li
                key={report.id}
                className="border-2 border-ink bg-card p-4 shadow-hard-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${statusClass(
                        report.status,
                      )}`}
                    >
                      {STATUS_LABELS[report.status] ?? report.status}
                    </span>
                    <span className="border-2 border-ink bg-paper px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                      {REPORT_TARGET_LABELS[report.targetType] ?? report.targetType}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">
                      {formatDate(report.createdAt)}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-ink-muted">
                    举报人{" "}
                    {report.reporterDeletedAt
                      ? "已注销用户"
                      : report.reporterUsername}
                  </span>
                </div>

                <div className="mt-3 border-2 border-dashed border-ink/30 bg-paper/60 p-3">
                  <p className="text-xs font-bold text-ink-muted">
                    被举报对象
                  </p>
                  {target ? (
                    <>
                      <p className="mt-1 break-words font-serif text-lg font-black text-ink">
                        {isUserTarget ? (
                          target.label
                        ) : (
                          <Link
                            href={target.href}
                            className="hover:text-brick"
                          >
                            {target.label}
                          </Link>
                        )}
                      </p>
                      <p className="mt-1 line-clamp-3 text-sm leading-6 text-ink-muted">
                        {target.excerpt}
                      </p>
                      <p className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-bold text-ink-muted">
                        <span>
                          作者 {target.authorUsername}
                          {target.authorDeletedAt ? "（已注销）" : ""}
                          {target.authorBannedAt ? "（已封禁）" : ""}
                        </span>
                        {isUserTarget ? (
                          <Link
                            href={target.href}
                            className="border-b border-ink-muted hover:text-brick"
                          >
                            查看公开主页
                          </Link>
                        ) : null}
                      </p>
                    </>
                  ) : (
                    <p className="mt-1 text-sm text-ink-muted">
                      目标内容不存在或已被删除。
                    </p>
                  )}
                </div>

                <p className="mt-3 text-sm leading-6 text-ink">
                  <span className="font-bold">原因：</span>
                  {reportReasonLabel(report.reason)}
                </p>
                <p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink-muted">
                  {report.detail}
                </p>

                {report.status === "pending" ? (
                  <div className="mt-4 flex flex-wrap gap-2 border-t-2 border-dashed border-ink/25 pt-4">
                    {target && !isUserTarget ? (
                      <>
                        <form
                          action={resolveReportAction.bind(null, report.id)}
                        >
                          <input type="hidden" name="action" value="hide" />
                          <button type="submit" className="btn btn-ghost">
                            隐藏内容
                          </button>
                        </form>
                        <form
                          action={resolveReportAction.bind(null, report.id)}
                        >
                          <input type="hidden" name="action" value="delete" />
                          <button type="submit" className="btn btn-danger">
                            删除内容
                          </button>
                        </form>
                      </>
                    ) : null}
                    {target &&
                    !target.authorDeletedAt &&
                    target.authorRole !== "admin" ? (
                      <form action={resolveReportAction.bind(null, report.id)}>
                        <input type="hidden" name="action" value="ban" />
                        <button type="submit" className="btn btn-ghost">
                          {target.authorBannedAt
                            ? "作者已封禁，标记已处理"
                            : "封禁作者"}
                        </button>
                      </form>
                    ) : null}
                    <form action={resolveReportAction.bind(null, report.id)}>
                      <input type="hidden" name="action" value="dismiss" />
                      <button type="submit" className="btn btn-ghost">
                        驳回
                      </button>
                    </form>
                  </div>
                ) : (
                  <p className="mt-3 font-mono text-[10px] text-ink-muted">
                    {report.resolvedAt
                      ? `处理于 ${formatDate(report.resolvedAt)}`
                      : "已处理"}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="notice notice-muted">当前筛选下没有举报。</p>
      )}
    </div>
  );
}
