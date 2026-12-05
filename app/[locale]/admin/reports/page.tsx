import { count, desc, eq } from "drizzle-orm";
import { resolveReportAction } from "@/lib/admin-actions";
import { LocaleLink } from "@/components/locale-link";
import { db } from "@/db";
import { reports, users } from "@/db/schema";
import type { Locale, LocalizedCopy } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";
import {
  loadReportTargets,
  reportReasonLabel,
  reportTargetKey,
  reportTargetTypeLabel,
} from "@/lib/reports";
import { displayUsername } from "@/lib/user-display";

export const dynamic = "force-dynamic";

type AdminReportsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const COPY = {
  "zh-cn": {
    eyebrow: "REPORTS / 举报",
    title: "举报处置",
    intro: "处理用户举报：隐藏或删除内容、封禁作者，或驳回举报。",
    updatedHide: "内容已隐藏",
    updatedDelete: "内容已删除",
    updatedBan: "用户已封禁",
    updatedDismissed: "举报已驳回",
    updatedDefault: "举报状态已更新",
    errorPrefix: "操作失败：",
    errorId: "举报 ID 不合法",
    errorAction: "操作不合法",
    errorNotFound: "举报不存在",
    errorHandled: "该举报已处理",
    filterLabel: "举报状态筛选",
    all: "全部",
    reporter: "举报人",
    targetLabel: "被举报对象",
    author: "作者",
    authorDeleted: "（已注销）",
    authorBanned: "（已封禁）",
    viewProfile: "查看公开主页",
    targetMissing: "目标内容不存在或已被删除。",
    reason: "原因：",
    hideContent: "隐藏内容",
    deleteContent: "删除内容",
    banAuthor: "封禁作者",
    alreadyBanned: "作者已封禁，标记已处理",
    dismiss: "驳回",
    resolvedAt: "处理于 {date}",
    handled: "已处理",
    empty: "当前筛选下没有举报。",
  },
  "zh-tw": {
    eyebrow: "REPORTS / 檢舉",
    title: "檢舉處置",
    intro: "處理使用者檢舉：隱藏或刪除內容、封禁作者，或駁回檢舉。",
    updatedHide: "內容已隱藏",
    updatedDelete: "內容已刪除",
    updatedBan: "使用者已封禁",
    updatedDismissed: "檢舉已駁回",
    updatedDefault: "檢舉狀態已更新",
    errorPrefix: "操作失敗：",
    errorId: "檢舉 ID 不合法",
    errorAction: "操作不合法",
    errorNotFound: "檢舉不存在",
    errorHandled: "該檢舉已處理",
    filterLabel: "檢舉狀態篩選",
    all: "全部",
    reporter: "檢舉人",
    targetLabel: "被檢舉對象",
    author: "作者",
    authorDeleted: "（已註銷）",
    authorBanned: "（已封禁）",
    viewProfile: "查看公開主頁",
    targetMissing: "目標內容不存在或已被刪除。",
    reason: "原因：",
    hideContent: "隱藏內容",
    deleteContent: "刪除內容",
    banAuthor: "封禁作者",
    alreadyBanned: "作者已封禁，標記為已處理",
    dismiss: "駁回",
    resolvedAt: "處理於 {date}",
    handled: "已處理",
    empty: "目前篩選下沒有檢舉。",
  },
  en: {
    eyebrow: "REPORTS",
    title: "Report handling",
    intro:
      "Handle user reports by hiding or deleting content, banning the author, or dismissing the report.",
    updatedHide: "Content hidden",
    updatedDelete: "Content deleted",
    updatedBan: "User banned",
    updatedDismissed: "Report dismissed",
    updatedDefault: "Report status updated",
    errorPrefix: "Action failed: ",
    errorId: "Invalid report ID",
    errorAction: "Invalid action",
    errorNotFound: "Report not found",
    errorHandled: "This report has already been handled",
    filterLabel: "Report status filter",
    all: "All",
    reporter: "Reporter",
    targetLabel: "Reported item",
    author: "Author",
    authorDeleted: " (deleted)",
    authorBanned: " (banned)",
    viewProfile: "View public profile",
    targetMissing: "The target content does not exist or has been deleted.",
    reason: "Reason: ",
    hideContent: "Hide content",
    deleteContent: "Delete content",
    banAuthor: "Ban author",
    alreadyBanned: "Author already banned — mark as handled",
    dismiss: "Dismiss",
    resolvedAt: "Handled at {date}",
    handled: "Handled",
    empty: "No reports match this filter.",
  },
} as const;

const STATUS_LABELS: Record<string, LocalizedCopy<string>> = {
  pending: { "zh-cn": "待处理", "zh-tw": "待處理", en: "Pending" },
  resolved: { "zh-cn": "已处置", "zh-tw": "已處置", en: "Resolved" },
  dismissed: { "zh-cn": "已驳回", "zh-tw": "已駁回", en: "Dismissed" },
};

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

function statusLabel(status: string, locale: Locale) {
  return STATUS_LABELS[status]?.[locale] ?? status;
}

function updatedLabel(updated: string, copy: (typeof COPY)[Locale]) {
  if (updated === "hide") return copy.updatedHide;
  if (updated === "delete") return copy.updatedDelete;
  if (updated === "ban") return copy.updatedBan;
  if (updated === "dismissed") return copy.updatedDismissed;
  return copy.updatedDefault;
}

function errorText(code: string, copy: (typeof COPY)[Locale]) {
  if (code === "id") return copy.errorId;
  if (code === "action") return copy.errorAction;
  if (code === "notfound") return copy.errorNotFound;
  if (code === "handled") return copy.errorHandled;
  return code;
}

function statusClass(status: string) {
  if (status === "pending") return "bg-mustard text-ink";
  if (status === "resolved") return "bg-moss text-paper";
  return "bg-paper-deep text-ink-muted";
}

export default async function AdminReportsPage({
  searchParams,
}: AdminReportsPageProps) {
  const [search, locale] = await Promise.all([searchParams, getLocale()]);
  const copy = COPY[locale];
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
  const targets = await loadReportTargets(rows, locale);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-[2.5px] border-ink pb-4">
        <div>
          <p className="eyebrow text-brick">{copy.eyebrow}</p>
          <h2 className="mt-2 font-serif text-3xl font-black text-ink">
            {copy.title}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{copy.intro}</p>
        </div>
      </div>

      {updated ? (
        <p role="status" className="notice notice-success">
          {updatedLabel(updated, copy)}
          {locale === "en" ? "." : "。"}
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
          ["pending", STATUS_LABELS.pending[locale]],
          ["resolved", STATUS_LABELS.resolved[locale]],
          ["dismissed", STATUS_LABELS.dismissed[locale]],
          ["all", copy.all],
        ].map(([value, label]) => (
          <LocaleLink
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
          </LocaleLink>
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
                      {statusLabel(report.status, locale)}
                    </span>
                    <span className="border-2 border-ink bg-paper px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                      {reportTargetTypeLabel(report.targetType, locale)}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">
                      {formatDate(report.createdAt, locale)}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-ink-muted">
                    {copy.reporter}{" "}
                    {displayUsername(
                      report.reporterUsername,
                      report.reporterDeletedAt,
                      locale,
                    )}
                  </span>
                </div>

                <div className="mt-3 border-2 border-dashed border-ink/30 bg-paper/60 p-3">
                  <p className="text-xs font-bold text-ink-muted">
                    {copy.targetLabel}
                  </p>
                  {target ? (
                    <>
                      <p className="mt-1 break-words font-serif text-lg font-black text-ink">
                        {isUserTarget ? (
                          target.label
                        ) : (
                          <LocaleLink
                            href={target.href}
                            className="hover:text-brick"
                          >
                            {target.label}
                          </LocaleLink>
                        )}
                      </p>
                      <p className="mt-1 line-clamp-3 text-sm leading-6 text-ink-muted">
                        {target.excerpt}
                      </p>
                      <p className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-bold text-ink-muted">
                        <span>
                          {copy.author} {target.authorUsername}
                          {target.authorDeletedAt ? copy.authorDeleted : ""}
                          {target.authorBannedAt ? copy.authorBanned : ""}
                        </span>
                        {isUserTarget ? (
                          <LocaleLink
                            href={target.href}
                            className="border-b border-ink-muted hover:text-brick"
                          >
                            {copy.viewProfile}
                          </LocaleLink>
                        ) : null}
                      </p>
                    </>
                  ) : (
                    <p className="mt-1 text-sm text-ink-muted">
                      {copy.targetMissing}
                    </p>
                  )}
                </div>

                <p className="mt-3 text-sm leading-6 text-ink">
                  <span className="font-bold">{copy.reason}</span>
                  {reportReasonLabel(report.reason, locale)}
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
                            {copy.hideContent}
                          </button>
                        </form>
                        <form
                          action={resolveReportAction.bind(null, report.id)}
                        >
                          <input type="hidden" name="action" value="delete" />
                          <button type="submit" className="btn btn-danger">
                            {copy.deleteContent}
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
                            ? copy.alreadyBanned
                            : copy.banAuthor}
                        </button>
                      </form>
                    ) : null}
                    <form action={resolveReportAction.bind(null, report.id)}>
                      <input type="hidden" name="action" value="dismiss" />
                      <button type="submit" className="btn btn-ghost">
                        {copy.dismiss}
                      </button>
                    </form>
                  </div>
                ) : (
                  <p className="mt-3 font-mono text-[10px] text-ink-muted">
                    {report.resolvedAt
                      ? format(copy.resolvedAt, {
                          date: formatDate(report.resolvedAt, locale),
                        })
                      : copy.handled}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="notice notice-muted">{copy.empty}</p>
      )}
    </div>
  );
}
