import { getLocale } from "@/lib/i18n/server";
import {
  REPORT_REASONS,
  reportTargetTypeLabel,
  type ReportTargetType,
} from "@/lib/reports";

const COPY = {
  "zh-cn": {
    reportType: "举报{type}",
    reason: "举报原因",
    chooseReason: "请选择原因",
    detail: "补充说明（1–500 字）",
    detailPlaceholder: "请说明具体问题，方便管理员核实。",
    note: "同一内容每位用户只能举报一次。",
    submit: "提交举报",
  },
  "zh-tw": {
    reportType: "檢舉{type}",
    reason: "檢舉原因",
    chooseReason: "請選擇原因",
    detail: "補充說明（1–500 字）",
    detailPlaceholder: "請說明具體問題，方便管理員核實。",
    note: "同一內容每位使用者只能檢舉一次。",
    submit: "提交檢舉",
  },
  en: {
    reportType: "Report {type}",
    reason: "Reason",
    chooseReason: "Choose a reason",
    detail: "Details (1–500 characters)",
    detailPlaceholder:
      "Describe the specific issue so admins can verify it.",
    note: "Each user can report the same content only once.",
    submit: "Submit report",
  },
} as const;

type ReportFormProps = {
  targetType: ReportTargetType;
  targetId: string;
  /** 举报完成后返回的站内路径（可带查询参数） */
  next: string;
  /** 返回后定位的锚点，例如 comments / supplements */
  anchor?: string;
  className?: string;
};

export async function ReportForm({
  targetType,
  targetId,
  next,
  anchor,
  className = "",
}: ReportFormProps) {
  const locale = await getLocale();
  const copy = COPY[locale];

  return (
    <details
      className={`border-2 border-dashed border-ink/40 bg-paper/70 ${className}`}
    >
      <summary className="flex min-h-11 cursor-pointer select-none items-center gap-2 px-3 font-mono text-[11px] font-bold tracking-[0.08em] text-ink-muted marker:text-brick hover:text-brick">
        <span aria-hidden="true">⚑</span>
        {copy.reportType.replace(
          "{type}",
          reportTargetTypeLabel(targetType, locale),
        )}
      </summary>
      <form
        action="/api/v1/reports"
        method="post"
        className="space-y-3 border-t-2 border-dashed border-ink/30 p-3"
      >
        <input type="hidden" name="targetType" value={targetType} />
        <input type="hidden" name="targetId" value={targetId} />
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="anchor" value={anchor ?? ""} />

        <label className="block">
          <span className="field-label">{copy.reason}</span>
          <select name="reason" required defaultValue="" className="field">
            <option value="" disabled>
              {copy.chooseReason}
            </option>
            {REPORT_REASONS.map((reason) => (
              <option key={reason.value} value={reason.value}>
                {reason.label[locale]}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="field-label">{copy.detail}</span>
          <textarea
            name="detail"
            required
            rows={3}
            maxLength={500}
            placeholder={copy.detailPlaceholder}
            className="field leading-6"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs leading-5 text-ink-muted">{copy.note}</span>
          <button type="submit" className="btn btn-ghost">
            {copy.submit}
          </button>
        </div>
      </form>
    </details>
  );
}
