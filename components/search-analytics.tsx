"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics/client";

type SearchAnalyticsProps = {
  query?: string;
  category?: string;
  region?: string;
  decade?: number;
  resultCount: number;
};

/** 搜索页 / 分类页挂载时记录一次搜索与筛选事件，供看板统计搜索词与零结果。 */
export function SearchAnalytics({
  query,
  category,
  region,
  decade,
  resultCount,
}: SearchAnalyticsProps) {
  const firedRef = useRef(false);

  useEffect(() => {
    if (firedRef.current) return;
    if (!query && !category && !region && !decade) return;
    firedRef.current = true;

    if (category || region || decade) {
      trackEvent("filter", {
        metadata: {
          category: category ?? null,
          region: region ?? null,
          decade: decade ?? null,
          resultCount,
        },
      });
    }

    if (query) {
      trackEvent("search", {
        metadata: {
          query,
          resultCount,
          hasResults: resultCount > 0,
          category: category ?? null,
          region: region ?? null,
          decade: decade ?? null,
        },
      });
    }
  }, [query, category, region, decade, resultCount]);

  return null;
}
