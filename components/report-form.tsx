import {
  REPORT_REASONS,
  REPORT_TARGET_LABELS,
  type ReportTargetType,
} from "@/lib/reports";

type ReportFormProps = {
  targetType: ReportTargetType;
  targetId: string;
  /** 举报完成后返回的站内路径（可带查询参数） */
  next: string;
  /** 返回后定位的锚点，例如 comments / supplements */
  anchor?: string;
  className?: string;
};

export function ReportForm({
  targetType,
  targetId,
  next,
  anchor,
  className = "",
}: ReportFormProps) {
  return (
    <details
      className={`border-2 border-dashed border-ink/40 bg-paper/70 ${className}`}
    >
      <summary className="flex min-h-11 cursor-pointer select-none items-center gap-2 px-3 font-mono text-[11px] font-bold tracking-[0.08em] text-ink-muted marker:text-brick hover:text-brick">
        <span aria-hidden="true">⚑</span>
        举报{REPORT_TARGET_LABELS[targetType]}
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
          <span className="field-label">举报原因</span>
          <select name="reason" required defaultValue="" className="field">
            <option value="" disabled>
              请选择原因
            </option>
            {REPORT_REASONS.map((reason) => (
              <option key={reason.value} value={reason.value}>
                {reason.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="field-label">补充说明（1–500 字）</span>
          <textarea
            name="detail"
            required
            rows={3}
            maxLength={500}
            placeholder="请说明具体问题，方便管理员核实。"
            className="field leading-6"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs leading-5 text-ink-muted">
            同一内容每位用户只能举报一次。
          </span>
          <button type="submit" className="btn btn-ghost">
            提交举报
          </button>
        </div>
      </form>
    </details>
  );
}
