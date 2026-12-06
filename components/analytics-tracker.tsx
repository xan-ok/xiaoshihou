"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackEvent } from "@/lib/analytics/client";

const ITEM_PATH = /^\/(?:zh-cn|zh-tw|en)\/item\/([0-9a-f-]{36})$/i;

/** 根布局挂载：按 pathname + 查询串记录页面浏览，条目页额外记录 item_view。 */
export function AnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastPathRef = useRef<string | null>(null);

  useEffect(() => {
    const search = searchParams.toString();
    const key = search ? `${pathname}?${search}` : pathname;
    if (lastPathRef.current === key) return;
    lastPathRef.current = key;

    trackEvent("page_view");

    const itemMatch = pathname.match(ITEM_PATH);
    if (itemMatch) trackEvent("item_view", { itemId: itemMatch[1] });
  }, [pathname, searchParams]);

  return null;
}
