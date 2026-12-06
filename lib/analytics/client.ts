"use client";

import { isLocale, type Locale } from "@/lib/i18n/config";
import type { AnalyticsEventName } from "./constants";

const COLLECT_ENDPOINT = "/api/v1/analytics/collect";

type TrackOptions = {
  itemId?: string;
  metadata?: Record<string, string | number | boolean | null>;
};

function currentLocale(pathname: string): Locale | undefined {
  const first = pathname.split("/")[1];
  return isLocale(first) ? first : undefined;
}

function externalReferrer() {
  if (!document.referrer) return undefined;
  try {
    const referrer = new URL(document.referrer);
    if (referrer.origin === window.location.origin) return undefined;
    return referrer.href;
  } catch {
    return undefined;
  }
}

/**
 * 发送匿名事件。优先 sendBeacon（不阻塞页面卸载），失败时退回 keepalive fetch。
 * 身份与归因由服务端 Cookie 维护，这里不读取任何用户信息。
 */
export function trackEvent(name: AnalyticsEventName, options: TrackOptions = {}) {
  if (typeof window === "undefined") return;

  const url = new URL(window.location.href);
  const payload = {
    name,
    path: `${url.pathname}${url.search}`.slice(0, 300),
    locale: currentLocale(url.pathname),
    itemId: options.itemId,
    metadata: options.metadata,
    referrer: externalReferrer(),
    utmSource: url.searchParams.get("utm_source") ?? undefined,
    utmMedium: url.searchParams.get("utm_medium") ?? undefined,
    utmCampaign: url.searchParams.get("utm_campaign") ?? undefined,
  };

  const body = JSON.stringify(payload);

  try {
    const blob = new Blob([body], { type: "application/json" });
    if (navigator.sendBeacon?.(COLLECT_ENDPOINT, blob)) return;
  } catch {
    // 继续走 fetch 兜底。
  }

  void fetch(COLLECT_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
    credentials: "same-origin",
  }).catch(() => {});
}
