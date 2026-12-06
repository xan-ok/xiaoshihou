import type { Metadata } from "next";
import { AnalyticsChart } from "@/components/analytics-chart";
import { LocaleLink } from "@/components/locale-link";
import {
  getAnalyticsDashboard,
  type RetentionMetric,
} from "@/lib/analytics/queries";
import {
  addDays,
  daysBetween,
  isValidDay,
  todayInAnalyticsZone,
} from "@/lib/analytics/range";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": {
    metaTitle: "数据看板 · 小时候后台",
    eyebrow: "ANALYTICS / 数据看板",
    title: "数据看板",
    intro:
      "第一方匿名统计，管理员访问不计入；日界为 Asia/Shanghai，原始事件保留 90 天。",
    range7: "最近 7 天",
    range30: "最近 30 天",
    custom: "自定义区间",
    from: "开始日期",
    to: "结束日期",
    apply: "查看",
    rangeText: "{from} 至 {to}",
    clamped: "自定义区间最多 90 天，已自动裁剪开始日期。",
    invalid: "自定义日期不合法，已回到最近 7 天。",
    pv: "页面浏览量",
    pvHint: "page_view 事件数",
    uv: "独立访客",
    uvHint: "区间内去重匿名访客",
    sessions: "会话数",
    sessionsHint: "30 分钟无事件后开启新会话",
    visits: "访问量",
    visitsHint: "按天去重会话之和",
    trend: "访问趋势",
    trendHint: "柱：页面浏览 · 线：独立访客",
    returning: "7 日回访率",
    returningHint: "截至区间末日近 7 天，有 ≥2 个访问日的访客占比",
    retention: "留存",
    retentionHint: "以区间内首次访问为 cohort，仅统计已成熟样本",
    d1: "次日留存",
    d7: "7 日留存",
    d30: "30 日留存",
    sample: "样本 {eligible} · 回访 {retained}",
    funnel: "条目漏斗",
    funnelHint: "去重访客；收藏只计新增，补充以提交为准",
    viewed: "浏览条目",
    favorited: "收藏",
    rated: "评分",
    supplemented: "补充",
    supplementRatio: "被补充的条目占比",
    supplementRatioHint: "有补充事件的条目 / 有浏览事件的条目",
    notificationRate: "通知打开率",
    notificationHint: "通知点击 / 收件箱通知展示次数",
    notificationDetail: "点击 {clicks} · 展示 {impressions}",
    shareSignups: "分享回流注册",
    shareSignupsHint: "utm_source 以 share 开头（分享卡片）的注册事件",
    sources: "来源渠道与 UTM",
    source: "来源",
    medium: "媒介",
    domain: "外部域名",
    visitors: "访客",
    views: "浏览",
    external: "外部域名来源",
    searchTerms: "搜索词排行",
    zeroTerms: "搜不到结果的词",
    term: "搜索词",
    hits: "次数",
    locales: "语言分布",
    countries: "地区分布",
    unknown: "未知",
    conversion: "转化",
    signupConversion: "注册转化",
    submitConversion: "投稿转化",
    conversionHint: "事件数 / 独立访客",
    empty: "暂无数据。",
    limits:
      "口径限制：匿名 Cookie 与浏览器清理会重置访客身份；被拦截的请求、广告拦截器和不支持 sendBeacon 的浏览器可能漏记；管理员访问已排除；地区来自 Cloudflare CF-IPCountry，仅作粗粒度参考；留存样本不足时显示 —。",
  },
  "zh-tw": {
    metaTitle: "資料看板 · 小時候後台",
    eyebrow: "ANALYTICS / 資料看板",
    title: "資料看板",
    intro:
      "第一方匿名統計，管理員造訪不計入；日界為 Asia/Shanghai，原始事件保留 90 天。",
    range7: "最近 7 天",
    range30: "最近 30 天",
    custom: "自訂區間",
    from: "開始日期",
    to: "結束日期",
    apply: "查看",
    rangeText: "{from} 至 {to}",
    clamped: "自訂區間最多 90 天，已自動裁剪開始日期。",
    invalid: "自訂日期不合法，已回到最近 7 天。",
    pv: "頁面瀏覽量",
    pvHint: "page_view 事件數",
    uv: "獨立訪客",
    uvHint: "區間內去重匿名訪客",
    sessions: "工作階段數",
    sessionsHint: "30 分鐘無事件後開啟新工作階段",
    visits: "造訪量",
    visitsHint: "依日去重工作階段之和",
    trend: "造訪趨勢",
    trendHint: "柱：頁面瀏覽 · 線：獨立訪客",
    returning: "7 日回訪率",
    returningHint: "截至區間末日近 7 天，有 ≥2 個造訪日的訪客占比",
    retention: "留存",
    retentionHint: "以區間內首次造訪為 cohort，僅統計已成熟樣本",
    d1: "次日留存",
    d7: "7 日留存",
    d30: "30 日留存",
    sample: "樣本 {eligible} · 回訪 {retained}",
    funnel: "條目漏斗",
    funnelHint: "去重訪客；收藏只計新增，補充以提交為準",
    viewed: "瀏覽條目",
    favorited: "收藏",
    rated: "評分",
    supplemented: "補充",
    supplementRatio: "被補充的條目占比",
    supplementRatioHint: "有補充事件的條目 / 有瀏覽事件的條目",
    notificationRate: "通知開啟率",
    notificationHint: "通知點擊 / 收件匣通知展示次數",
    notificationDetail: "點擊 {clicks} · 展示 {impressions}",
    shareSignups: "分享回流註冊",
    shareSignupsHint: "utm_source 以 share 開頭（分享卡片）的註冊事件",
    sources: "來源渠道與 UTM",
    source: "來源",
    medium: "媒介",
    domain: "外部網域",
    visitors: "訪客",
    views: "瀏覽",
    external: "外部網域來源",
    searchTerms: "搜尋詞排行",
    zeroTerms: "搜不到結果的詞",
    term: "搜尋詞",
    hits: "次數",
    locales: "語言分布",
    countries: "地區分布",
    unknown: "未知",
    conversion: "轉化",
    signupConversion: "註冊轉化",
    submitConversion: "投稿轉化",
    conversionHint: "事件數 / 獨立訪客",
    empty: "暫無資料。",
    limits:
      "口徑限制：匿名 Cookie 與瀏覽器清理會重置訪客身分；被攔截的請求、廣告封鎖器和不支援 sendBeacon 的瀏覽器可能漏記；管理員造訪已排除；地區來自 Cloudflare CF-IPCountry，僅作粗粒度參考；留存樣本不足時顯示 —。",
  },
  en: {
    metaTitle: "Analytics · Childhood Admin",
    eyebrow: "ANALYTICS",
    title: "Analytics",
    intro:
      "First-party anonymous measurement. Admin visits are excluded. Days use Asia/Shanghai; raw events are kept for 90 days.",
    range7: "Last 7 days",
    range30: "Last 30 days",
    custom: "Custom range",
    from: "Start date",
    to: "End date",
    apply: "View",
    rangeText: "{from} to {to}",
    clamped: "A custom range is capped at 90 days; the start date was adjusted.",
    invalid: "The custom dates were invalid, so the last 7 days are shown.",
    pv: "Page views",
    pvHint: "page_view events",
    uv: "Unique visitors",
    uvHint: "Distinct anonymous visitors in range",
    sessions: "Sessions",
    sessionsHint: "A new session starts after 30 minutes without events",
    visits: "Visits",
    visitsHint: "Sum of daily distinct sessions",
    trend: "Traffic trend",
    trendHint: "Bars: page views · Line: unique visitors",
    returning: "7-day return rate",
    returningHint:
      "Share of visitors with at least two visit days in the last 7 days ending on the range end",
    retention: "Retention",
    retentionHint:
      "Cohort is first visit within the range; only matured samples are counted",
    d1: "Day 1",
    d7: "Day 7",
    d30: "Day 30",
    sample: "Sample {eligible} · returned {retained}",
    funnel: "Entry funnel",
    funnelHint:
      "Distinct visitors; favorites count additions only, supplements count submissions",
    viewed: "Viewed entry",
    favorited: "Favorited",
    rated: "Rated",
    supplemented: "Supplemented",
    supplementRatio: "Entries with supplements",
    supplementRatioHint:
      "Entries with a supplement event / entries with a view event",
    notificationRate: "Notification open rate",
    notificationHint:
      "Notification clicks / notification impressions in the inbox",
    notificationDetail: "Clicks {clicks} · Impressions {impressions}",
    shareSignups: "Signups from shares",
    shareSignupsHint:
      "Signup events with utm_source starting with share (share cards)",
    sources: "Sources and UTM",
    source: "Source",
    medium: "Medium",
    domain: "Referrer domain",
    visitors: "Visitors",
    views: "Views",
    external: "External referrer domains",
    searchTerms: "Top search terms",
    zeroTerms: "Searches with no results",
    term: "Search term",
    hits: "Count",
    locales: "Language distribution",
    countries: "Region distribution",
    unknown: "Unknown",
    conversion: "Conversion",
    signupConversion: "Signup conversion",
    submitConversion: "Submission conversion",
    conversionHint: "Events / unique visitors",
    empty: "No data yet.",
    limits:
      "Limits: clearing browser cookies resets visitor identity; blocked requests, ad blockers, or browsers without sendBeacon may be missing; admin visits are excluded; region comes from Cloudflare CF-IPCountry and is coarse; retention shows — when the sample is too small.",
  },
} as const;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function formatRate(value: number | null) {
  return value === null ? "—" : `${value}%`;
}

function retentionText(metric: RetentionMetric) {
  return formatRate(metric.rate);
}

function barWidth(value: number, base: number) {
  if (base <= 0 || value <= 0) return 0;
  return Math.max(4, Math.round((value / base) * 100));
}

type PageProps = {
  searchParams: Promise<{
    range?: string;
    from?: string;
    to?: string;
  }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: COPY[locale].metaTitle };
}

export default async function AdminAnalyticsPage({ searchParams }: PageProps) {
  const locale = await getLocale();
  const copy = COPY[locale];
  const search = await searchParams;
  const today = todayInAnalyticsZone();

  let rangeKey: "7d" | "30d" | "custom" = "7d";
  if (search.range === "30d" || search.range === "custom") {
    rangeKey = search.range;
  }
  let from = addDays(today, -6);
  let to = today;
  let notice: string | null = null;

  if (rangeKey === "30d") {
    from = addDays(today, -29);
  }

  if (rangeKey === "custom") {
    if (isValidDay(search.from) && isValidDay(search.to)) {
      from = search.from;
      to = search.to;
      if (from > to) [from, to] = [to, from];
      if (daysBetween(from, to) > 89) {
        from = addDays(to, -89);
        notice = copy.clamped;
      }
    } else {
      rangeKey = "7d";
      from = addDays(today, -6);
      to = today;
      notice = copy.invalid;
    }
  }

  const data = await getAnalyticsDashboard({ from, to });
  const funnelSteps = [
    { label: copy.viewed, value: data.funnel.viewed },
    { label: copy.favorited, value: data.funnel.favorited },
    { label: copy.rated, value: data.funnel.rated },
    { label: copy.supplemented, value: data.funnel.supplemented },
  ];
  const funnelBase = data.funnel.viewed;

  const kpis = [
    {
      key: "pv",
      label: copy.pv,
      hint: copy.pvHint,
      value: data.kpi.pageViews,
      tone: "bg-brick text-paper",
    },
    {
      key: "uv",
      label: copy.uv,
      hint: copy.uvHint,
      value: data.kpi.visitors,
      tone: "bg-navy text-paper",
    },
    {
      key: "sessions",
      label: copy.sessions,
      hint: copy.sessionsHint,
      value: data.kpi.sessions,
      tone: "bg-mustard text-ink",
    },
    {
      key: "visits",
      label: copy.visits,
      hint: copy.visitsHint,
      value: data.kpi.visits,
      tone: "bg-moss text-paper",
    },
  ];

  const retentionRows = [
    { key: "d1", label: copy.d1, metric: data.retention.d1 },
    { key: "d7", label: copy.d7, metric: data.retention.d7 },
    { key: "d30", label: copy.d30, metric: data.retention.d30 },
  ];

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow text-brick">{copy.eyebrow}</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">
          {copy.title}
        </h2>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-ink-muted">
          {copy.intro}
        </p>
      </header>

      <section className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <LocaleLink
              href="/admin/analytics?range=7d"
              aria-current={rangeKey === "7d" ? "page" : undefined}
              className={`chip ${rangeKey === "7d" ? "chip-active" : ""}`}
            >
              {copy.range7}
            </LocaleLink>
            <LocaleLink
              href="/admin/analytics?range=30d"
              aria-current={rangeKey === "30d" ? "page" : undefined}
              className={`chip ${rangeKey === "30d" ? "chip-active" : ""}`}
            >
              {copy.range30}
            </LocaleLink>
            <span
              className={`chip border-2 ${
                rangeKey === "custom"
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/30 text-ink-muted"
              }`}
            >
              {copy.custom}
            </span>
          </div>
          <p className="font-mono text-[10px] font-bold tracking-[0.08em] text-ink-muted">
            {format(copy.rangeText, { from, to })}
          </p>
        </div>

        <form
          action={`/${locale}/admin/analytics`}
          method="get"
          className="mt-4 grid gap-3 border-t-2 border-dashed border-ink/25 pt-4 sm:grid-cols-[auto_auto_auto_auto] sm:items-end"
        >
          <input type="hidden" name="range" value="custom" />
          <label className="block">
            <span className="field-label">{copy.from}</span>
            <input
              type="date"
              name="from"
              defaultValue={from}
              className="field font-mono"
            />
          </label>
          <label className="block">
            <span className="field-label">{copy.to}</span>
            <input
              type="date"
              name="to"
              defaultValue={to}
              className="field font-mono"
            />
          </label>
          <button type="submit" className="btn btn-primary">
            {copy.apply}
          </button>
        </form>

        {notice ? (
          <p role="status" className="notice notice-muted mt-3">
            {notice}
          </p>
        ) : null}
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((card) => (
          <div
            key={card.key}
            className="relative border-[2.5px] border-ink bg-card shadow-hard-sm"
          >
            <div className={`h-2.5 border-b-2 border-ink ${card.tone}`} />
            <div className="p-4">
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-ink-muted">
                {card.label}
              </p>
              <p
                className="mt-2 font-serif text-4xl font-black leading-none text-ink"
                data-testid={`analytics-kpi-${card.key}`}
              >
                {card.value}
              </p>
              <p className="mt-2 text-[10px] leading-4 text-ink-muted">
                {card.hint}
              </p>
            </div>
          </div>
        ))}
      </section>

      <section className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-serif text-xl font-black text-ink">
            {copy.trend}
          </h3>
          <span className="font-mono text-[10px] text-ink-muted">
            {copy.trendHint}
          </span>
        </div>
        <div className="mt-4">
          <AnalyticsChart
            series={data.series}
            pageViewsLabel={copy.pv}
            visitorsLabel={copy.uv}
            ariaLabel={copy.trend}
          />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
          <h3 className="font-serif text-xl font-black text-ink">
            {copy.returning}
          </h3>
          <p className="mt-1 text-xs leading-5 text-ink-muted">
            {copy.returningHint}
          </p>
          <p
            className="mt-4 font-serif text-5xl font-black leading-none text-brick"
            data-testid="analytics-returning"
          >
            {formatRate(data.returning.rate)}
          </p>
          <p className="mt-2 font-mono text-[10px] text-ink-muted">
            {format(copy.sample, {
              eligible: data.returning.visitors,
              retained: data.returning.returning,
            })}
          </p>
        </div>

        <div className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
          <h3 className="font-serif text-xl font-black text-ink">
            {copy.retention}
          </h3>
          <p className="mt-1 text-xs leading-5 text-ink-muted">
            {copy.retentionHint}
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {retentionRows.map((row) => (
              <div
                key={row.key}
                className="border-2 border-ink bg-paper px-2 py-3 text-center"
              >
                <p className="font-mono text-[9px] font-bold tracking-[0.08em] text-ink-muted">
                  {row.label}
                </p>
                <p
                  className="mt-1 font-serif text-2xl font-black text-ink"
                  data-testid={`analytics-${row.key}`}
                >
                  {retentionText(row.metric)}
                </p>
                <p className="mt-1 font-mono text-[8px] leading-3 text-ink-muted">
                  {format(copy.sample, {
                    eligible: row.metric.eligible,
                    retained: row.metric.retained,
                  })}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-serif text-xl font-black text-ink">
            {copy.funnel}
          </h3>
          <span className="font-mono text-[10px] text-ink-muted">
            {copy.funnelHint}
          </span>
        </div>
        <ol className="mt-4 space-y-3">
          {funnelSteps.map((step, index) => (
            <li key={step.label}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-bold text-ink">
                  {index + 1}. {step.label}
                </span>
                <span
                  className="font-mono text-lg font-black text-ink"
                  data-testid={`analytics-funnel-${["viewed", "favorited", "rated", "supplemented"][index]}`}
                >
                  {step.value}
                </span>
              </div>
              <div className="mt-1 h-3 border-2 border-ink bg-paper">
                <div
                  className="h-full bg-brick"
                  style={{ width: `${barWidth(step.value, funnelBase)}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-5 border-t-2 border-dashed border-ink/25 pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-ink">
                {copy.supplementRatio}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {copy.supplementRatioHint}
              </p>
            </div>
            <p
              className="font-serif text-3xl font-black text-ink"
              data-testid="analytics-supplement-ratio"
            >
              {formatRate(data.supplementedItems.rate)}
            </p>
          </div>
          <p className="mt-1 font-mono text-[10px] text-ink-muted">
            {format(copy.sample, {
              eligible: data.supplementedItems.viewedItems,
              retained: data.supplementedItems.supplementedItems,
            })}
          </p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
          <h3 className="font-serif text-xl font-black text-ink">
            {copy.notificationRate}
          </h3>
          <p className="mt-1 text-xs text-ink-muted">
            {copy.notificationHint}
          </p>
          <p
            className="mt-4 font-serif text-5xl font-black leading-none text-navy"
            data-testid="analytics-notification-rate"
          >
            {formatRate(data.notifications.rate)}
          </p>
          <p className="mt-2 font-mono text-[10px] text-ink-muted">
            {format(copy.notificationDetail, {
              clicks: data.notifications.clicks,
              impressions: data.notifications.impressions,
            })}
          </p>
        </div>

        <div className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
          <h3 className="font-serif text-xl font-black text-ink">
            {copy.shareSignups}
          </h3>
          <p className="mt-1 text-xs text-ink-muted">
            {copy.shareSignupsHint}
          </p>
          <p
            className="mt-4 font-serif text-5xl font-black leading-none text-moss"
            data-testid="analytics-share-signups"
          >
            {data.shareSignups}
          </p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
          <h3 className="font-serif text-xl font-black text-ink">
            {copy.sources}
          </h3>
          {data.sources.length > 0 ? (
            <div className="mt-3 overflow-x-auto">
              <table className="table-ink text-sm" data-testid="analytics-sources">
                <thead>
                  <tr>
                    <th>{copy.source}</th>
                    <th>{copy.medium}</th>
                    <th>{copy.domain}</th>
                    <th>{copy.visitors}</th>
                    <th>{copy.views}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.sources.map((row, index) => (
                    <tr key={`${row.source}-${row.medium}-${row.domain}-${index}`}>
                      <td className="font-bold">{row.source}</td>
                      <td>{row.medium}</td>
                      <td className="font-mono text-[11px]">
                        {row.domain || "—"}
                      </td>
                      <td>{row.visitors}</td>
                      <td>{row.pageViews}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-3 text-sm text-ink-muted">{copy.empty}</p>
          )}
        </div>

        <div className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
          <h3 className="font-serif text-xl font-black text-ink">
            {copy.external}
          </h3>
          {data.externalDomains.length > 0 ? (
            <ul className="mt-3 space-y-2" data-testid="analytics-external">
              {data.externalDomains.map((row) => (
                <li
                  key={row.domain}
                  className="flex items-center justify-between gap-3 border-b border-ink/20 pb-2 text-sm"
                >
                  <span className="font-mono text-[12px] font-bold text-ink">
                    {row.domain}
                  </span>
                  <span className="text-ink-muted">
                    {copy.visitors} {row.visitors} · {copy.views}{" "}
                    {row.pageViews}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink-muted">{copy.empty}</p>
          )}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
          <h3 className="font-serif text-xl font-black text-ink">
            {copy.searchTerms}
          </h3>
          {data.searchTerms.length > 0 ? (
            <ol className="mt-3 space-y-2" data-testid="analytics-search-terms">
              {data.searchTerms.map((row, index) => (
                <li
                  key={row.term}
                  className="flex items-center justify-between gap-3 border-b border-ink/20 pb-2 text-sm"
                >
                  <span className="font-bold text-ink">
                    {String(index + 1).padStart(2, "0")}. {row.term}
                  </span>
                  <span className="font-mono text-ink-muted">{row.count}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-ink-muted">{copy.empty}</p>
          )}
        </div>

        <div className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
          <h3 className="font-serif text-xl font-black text-ink text-brick">
            {copy.zeroTerms}
          </h3>
          {data.zeroResultTerms.length > 0 ? (
            <ol className="mt-3 space-y-2" data-testid="analytics-zero-terms">
              {data.zeroResultTerms.map((row, index) => (
                <li
                  key={row.term}
                  className="flex items-center justify-between gap-3 border-b border-ink/20 pb-2 text-sm"
                >
                  <span className="font-bold text-ink">
                    {String(index + 1).padStart(2, "0")}. {row.term}
                  </span>
                  <span className="font-mono text-ink-muted">{row.count}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-ink-muted">{copy.empty}</p>
          )}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
          <h3 className="font-serif text-xl font-black text-ink">
            {copy.locales}
          </h3>
          <ul className="mt-3 space-y-2" data-testid="analytics-locales">
            {data.locales.length > 0 ? (
              data.locales.map((row) => (
                <li key={row.locale} className="text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-ink">
                      {row.locale === "unknown" ? copy.unknown : row.locale}
                    </span>
                    <span className="font-mono text-ink-muted">
                      {copy.visitors} {row.visitors}
                    </span>
                  </div>
                  <div className="mt-1 h-2 border border-ink bg-paper">
                    <div
                      className="h-full bg-mustard"
                      style={{
                        width: `${barWidth(
                          row.pageViews,
                          Math.max(
                            1,
                            ...data.locales.map((item) => item.pageViews),
                          ),
                        )}%`,
                      }}
                    />
                  </div>
                </li>
              ))
            ) : (
              <li className="text-sm text-ink-muted">{copy.empty}</li>
            )}
          </ul>
        </div>

        <div className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
          <h3 className="font-serif text-xl font-black text-ink">
            {copy.countries}
          </h3>
          <ul className="mt-3 space-y-2" data-testid="analytics-countries">
            {data.countries.length > 0 ? (
              data.countries.map((row) => (
                <li
                  key={row.country}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span className="font-mono font-bold text-ink">
                    {row.country === "unknown" ? copy.unknown : row.country}
                  </span>
                  <span className="text-ink-muted">
                    {copy.visitors} {row.visitors}
                  </span>
                </li>
              ))
            ) : (
              <li className="text-sm text-ink-muted">{copy.empty}</li>
            )}
          </ul>
        </div>

        <div className="hard-frame-sm min-w-0 bg-card p-4 sm:p-5">
          <h3 className="font-serif text-xl font-black text-ink">
            {copy.conversion}
          </h3>
          <div className="mt-3 space-y-4">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-ink">
                  {copy.signupConversion}
                </span>
                <span
                  className="font-serif text-2xl font-black text-brick"
                  data-testid="analytics-signup-conversion"
                >
                  {formatRate(data.conversions.signupRate)}
                </span>
              </div>
              <p className="font-mono text-[9px] text-ink-muted">
                {copy.conversionHint}
              </p>
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-ink">
                  {copy.submitConversion}
                </span>
                <span
                  className="font-serif text-2xl font-black text-navy"
                  data-testid="analytics-submit-conversion"
                >
                  {formatRate(data.conversions.submitRate)}
                </span>
              </div>
              <p className="font-mono text-[9px] text-ink-muted">
                {copy.conversionHint}
              </p>
            </div>
            <div className="border-t-2 border-dashed border-ink/20 pt-3 font-mono text-[10px] leading-5 text-ink-muted">
              {copy.signupConversion}: {data.conversions.signups} /{" "}
              {data.kpi.visitors}
              <br />
              {copy.submitConversion}: {data.conversions.submits} /{" "}
              {data.kpi.visitors}
            </div>
          </div>
        </div>
      </section>

      <p className="border-2 border-dashed border-ink/40 bg-card/60 p-4 text-xs leading-6 text-ink-muted">
        {copy.limits}
      </p>
    </div>
  );
}
