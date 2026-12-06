/** 第一方埋点事件名。新增事件时同步后台口径与隐私政策说明。 */
export const ANALYTICS_EVENTS = [
  "page_view",
  "item_view",
  "search",
  "filter",
  "share_card",
  "follow",
  "favorite",
  "rating",
  "supplement",
  "submit",
  "signup",
  "notification_click",
  "inbox_view",
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[number];

export const ANALYTICS_EVENT_NAMES = new Set<string>(ANALYTICS_EVENTS);

export const VISITOR_COOKIE = "xs_vid";
export const SESSION_COOKIE = "xs_sid";
export const ATTRIBUTION_COOKIE = "xs_attr";

export const VISITOR_MAX_AGE = 60 * 60 * 24 * 365;
export const SESSION_MAX_AGE = 60 * 30;
export const ATTRIBUTION_MAX_AGE = 60 * 60 * 24 * 30;

/** 原始事件保留 90 天；聚合表长期保留。 */
export const RAW_EVENT_RETENTION_DAYS = 90;

export const ANALYTICS_TIME_ZONE = "Asia/Shanghai";
