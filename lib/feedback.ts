import type { Locale, LocalizedCopy } from "./i18n/config";

export type FeedbackType =
  | "bug"
  | "suggestion"
  | "content"
  | "account"
  | "other";

export type FeedbackStatus = "pending" | "processing" | "resolved";

export const FEEDBACK_TYPES: {
  value: FeedbackType;
  label: LocalizedCopy<string>;
}[] = [
  {
    value: "bug",
    label: { "zh-cn": "功能异常", "zh-tw": "功能異常", en: "Bug" },
  },
  {
    value: "suggestion",
    label: { "zh-cn": "功能建议", "zh-tw": "功能建議", en: "Suggestion" },
  },
  {
    value: "content",
    label: { "zh-cn": "内容问题", "zh-tw": "內容問題", en: "Content issue" },
  },
  {
    value: "account",
    label: { "zh-cn": "账号问题", "zh-tw": "帳號問題", en: "Account issue" },
  },
  { value: "other", label: { "zh-cn": "其他", "zh-tw": "其他", en: "Other" } },
];

export const FEEDBACK_STATUS_LABELS: Record<
  FeedbackStatus,
  LocalizedCopy<string>
> = {
  pending: { "zh-cn": "待处理", "zh-tw": "待處理", en: "Pending" },
  processing: { "zh-cn": "处理中", "zh-tw": "處理中", en: "In progress" },
  resolved: { "zh-cn": "已处理", "zh-tw": "已處理", en: "Resolved" },
};

export function isFeedbackType(value: string): value is FeedbackType {
  return FEEDBACK_TYPES.some((type) => type.value === value);
}

export function isFeedbackStatus(value: string): value is FeedbackStatus {
  return value in FEEDBACK_STATUS_LABELS;
}

export function feedbackTypeLabel(value: string, locale: Locale = "zh-cn") {
  const found = FEEDBACK_TYPES.find((type) => type.value === value);
  return found?.label[locale] ?? value;
}

export function feedbackStatusLabel(value: string, locale: Locale = "zh-cn") {
  return (
    (isFeedbackStatus(value)
      ? FEEDBACK_STATUS_LABELS[value][locale]
      : value) ?? value
  );
}
