import type { Locale } from "./i18n/config";

export const DELETED_USERNAME = "已注销用户";

const DELETED_LABEL: Record<Locale, string> = {
  "zh-cn": "已注销用户",
  "zh-tw": "已註銷使用者",
  en: "Deleted user",
};

export function displayUsername(
  username: string,
  deletedAt: Date | string | null | undefined,
  locale: Locale = "zh-cn",
) {
  return deletedAt ? DELETED_LABEL[locale] : username;
}
