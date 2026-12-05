export type FeedbackType =
  | "bug"
  | "suggestion"
  | "content"
  | "account"
  | "other";

export type FeedbackStatus = "pending" | "processing" | "resolved";

export const FEEDBACK_TYPES: { value: FeedbackType; label: string }[] = [
  { value: "bug", label: "功能异常" },
  { value: "suggestion", label: "功能建议" },
  { value: "content", label: "内容问题" },
  { value: "account", label: "账号问题" },
  { value: "other", label: "其他" },
];

export const FEEDBACK_STATUS_LABELS: Record<FeedbackStatus, string> = {
  pending: "待处理",
  processing: "处理中",
  resolved: "已处理",
};

const TYPE_LABELS = new Map<string, string>(
  FEEDBACK_TYPES.map((type) => [type.value, type.label]),
);

const STATUS_LABELS = new Map<string, string>(
  Object.entries(FEEDBACK_STATUS_LABELS),
);

export function isFeedbackType(value: string): value is FeedbackType {
  return TYPE_LABELS.has(value);
}

export function isFeedbackStatus(value: string): value is FeedbackStatus {
  return STATUS_LABELS.has(value);
}

export function feedbackTypeLabel(value: string) {
  return TYPE_LABELS.get(value) ?? value;
}

export function feedbackStatusLabel(value: string) {
  return STATUS_LABELS.get(value) ?? value;
}
