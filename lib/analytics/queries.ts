import { sql } from "@/db";
import { addDays, utcEndExclusive, utcStart } from "./range";

export type AnalyticsRange = { from: string; to: string };

export type DailyPoint = {
  day: string;
  pageViews: number;
  visitors: number;
  sessions: number;
};

export type RetentionMetric = {
  eligible: number;
  retained: number;
  rate: number | null;
};

export type SourceRow = {
  source: string;
  medium: string;
  domain: string;
  visitors: number;
  pageViews: number;
};

export type DomainRow = {
  domain: string;
  visitors: number;
  pageViews: number;
};

export type TermRow = { term: string; count: number };

export type LocaleRow = {
  locale: string;
  visitors: number;
  pageViews: number;
};

export type CountryRow = { country: string; visitors: number };

export type AnalyticsDashboard = {
  from: string;
  to: string;
  kpi: {
    pageViews: number;
    visitors: number;
    sessions: number;
    visits: number;
  };
  series: DailyPoint[];
  returning: { visitors: number; returning: number; rate: number | null };
  retention: {
    d1: RetentionMetric;
    d7: RetentionMetric;
    d30: RetentionMetric;
  };
  funnel: {
    viewed: number;
    favorited: number;
    rated: number;
    supplemented: number;
  };
  supplementedItems: {
    viewedItems: number;
    supplementedItems: number;
    rate: number | null;
  };
  notifications: { clicks: number; impressions: number; rate: number | null };
  shareSignups: number;
  sources: SourceRow[];
  externalDomains: DomainRow[];
  searchTerms: TermRow[];
  zeroResultTerms: TermRow[];
  locales: LocaleRow[];
  countries: CountryRow[];
  conversions: {
    signups: number;
    submits: number;
    signupRate: number | null;
    submitRate: number | null;
  };
};

function rate(numerator: number, denominator: number) {
  if (denominator <= 0) return null;
  return Math.round((numerator / denominator) * 1000) / 10;
}

function fillSeries(range: AnalyticsRange, rows: DailyPoint[]): DailyPoint[] {
  const byDay = new Map(rows.map((row) => [row.day, row]));
  const series: DailyPoint[] = [];
  let day = range.from;
  // 防御性上限：自定义区间最多 90 天，这里再加一层循环保护。
  for (let index = 0; index <= 366; index += 1) {
    const row = byDay.get(day);
    series.push(
      row ?? { day, pageViews: 0, visitors: 0, sessions: 0 },
    );
    if (day === range.to) break;
    day = addDays(day, 1);
  }
  return series;
}

export async function getAnalyticsDashboard(
  range: AnalyticsRange,
): Promise<AnalyticsDashboard> {
  // postgres.js 在当前驱动配置下不接受 Date 作为 where 参数，统一传 ISO 字符串。
  const from = utcStart(range.from).toISOString();
  const end = utcEndExclusive(range.to).toISOString();
  const returnStart = utcStart(addDays(range.to, -6)).toISOString();

  const [kpiRows, visitsRows, seriesRows, returningRows, retentionRows, funnelRows, itemRows, extraRows, sourceRows, domainRows, searchRows, zeroRows, localeRows, countryRows] =
    await Promise.all([
      sql<
        { page_views: number; visitors: number; sessions: number }[]
      >`
        select
          count(*) filter (where name = 'page_view')::int as page_views,
          count(distinct visitor_id)::int as visitors,
          count(distinct session_id)::int as sessions
        from analytics_events
        where created_at >= ${from} and created_at < ${end}
      `,
      sql<{ visits: number }[]>`
        select coalesce(sum(c), 0)::int as visits
        from (
          select count(distinct session_id)::int as c
          from analytics_events
          where created_at >= ${from} and created_at < ${end}
          group by (created_at at time zone 'Asia/Shanghai')::date
        ) daily
      `,
      sql<
        {
          day: string;
          page_views: number;
          visitors: number;
          sessions: number;
        }[]
      >`
        select
          to_char((created_at at time zone 'Asia/Shanghai')::date, 'YYYY-MM-DD') as day,
          count(*) filter (where name = 'page_view')::int as page_views,
          count(distinct visitor_id)::int as visitors,
          count(distinct session_id)::int as sessions
        from analytics_events
        where created_at >= ${from} and created_at < ${end}
        group by 1
        order by 1
      `,
      sql<{ visitors: number; returning: number }[]>`
        select
          count(*)::int as visitors,
          count(*) filter (where days >= 2)::int as returning
        from (
          select
            visitor_id,
            count(distinct (created_at at time zone 'Asia/Shanghai')::date)::int as days
          from analytics_events
          where created_at >= ${returnStart} and created_at < ${end}
          group by visitor_id
        ) per_visitor
      `,
      sql<
        {
          d1_eligible: number;
          d1_retained: number;
          d7_eligible: number;
          d7_retained: number;
          d30_eligible: number;
          d30_retained: number;
        }[]
      >`
        with first_seen as (
          select
            visitor_id,
            min((created_at at time zone 'Asia/Shanghai')::date) as first_day
          from analytics_events
          group by visitor_id
        ),
        cohort as (
          select visitor_id, first_day
          from first_seen
          where first_day between ${range.from}::date and ${range.to}::date
        ),
        activity as (
          select distinct
            visitor_id,
            (created_at at time zone 'Asia/Shanghai')::date as d
          from analytics_events
          where created_at >= ${from} and created_at < ${end}
        )
        select
          count(*) filter (where first_day <= ${range.to}::date - 1)::int as d1_eligible,
          count(*) filter (
            where first_day <= ${range.to}::date - 1
              and exists (
                select 1 from activity a
                where a.visitor_id = c.visitor_id and a.d = c.first_day + 1
              )
          )::int as d1_retained,
          count(*) filter (where first_day <= ${range.to}::date - 7)::int as d7_eligible,
          count(*) filter (
            where first_day <= ${range.to}::date - 7
              and exists (
                select 1 from activity a
                where a.visitor_id = c.visitor_id
                  and a.d between c.first_day + 1 and c.first_day + 7
              )
          )::int as d7_retained,
          count(*) filter (where first_day <= ${range.to}::date - 30)::int as d30_eligible,
          count(*) filter (
            where first_day <= ${range.to}::date - 30
              and exists (
                select 1 from activity a
                where a.visitor_id = c.visitor_id
                  and a.d between c.first_day + 1 and c.first_day + 30
              )
          )::int as d30_retained
        from cohort c
      `,
      sql<
        {
          viewed: number;
          favorited: number;
          rated: number;
          supplemented: number;
        }[]
      >`
        select
          count(distinct visitor_id) filter (where name = 'item_view')::int as viewed,
          count(distinct visitor_id) filter (where name = 'favorite')::int as favorited,
          count(distinct visitor_id) filter (where name = 'rating')::int as rated,
          count(distinct visitor_id) filter (where name = 'supplement')::int as supplemented
        from analytics_events
        where created_at >= ${from} and created_at < ${end}
      `,
      sql<{ viewed_items: number; supplemented_items: number }[]>`
        select
          count(distinct item_id) filter (where name = 'item_view' and item_id is not null)::int as viewed_items,
          count(distinct item_id) filter (where name = 'supplement' and item_id is not null)::int as supplemented_items
        from analytics_events
        where created_at >= ${from} and created_at < ${end}
      `,
      sql<
        {
          clicks: number;
          impressions: number;
          share_signups: number;
          signups: number;
          submits: number;
        }[]
      >`
        select
          count(*) filter (where name = 'notification_click')::int as clicks,
          coalesce(
            sum(
              case when name = 'inbox_view'
                then coalesce((metadata ->> 'impressions')::int, 0)
                else 0
              end
            ),
            0
          )::int as impressions,
          count(*) filter (
            where name = 'signup' and coalesce(utm_source, '') like 'share%'
          )::int as share_signups,
          count(*) filter (where name = 'signup')::int as signups,
          count(*) filter (where name = 'submit')::int as submits
        from analytics_events
        where created_at >= ${from} and created_at < ${end}
      `,
      sql<
        {
          source: string;
          medium: string;
          domain: string;
          visitors: number;
          page_views: number;
        }[]
      >`
        select
          coalesce(nullif(utm_source, ''), 'direct') as source,
          coalesce(nullif(utm_medium, ''), 'none') as medium,
          coalesce(referrer_domain, '') as domain,
          count(distinct visitor_id)::int as visitors,
          count(*)::int as page_views
        from analytics_events
        where created_at >= ${from} and created_at < ${end}
          and name = 'page_view'
        group by 1, 2, 3
        order by page_views desc, visitors desc
        limit 12
      `,
      sql<{ domain: string; visitors: number; page_views: number }[]>`
        select
          referrer_domain as domain,
          count(distinct visitor_id)::int as visitors,
          count(*)::int as page_views
        from analytics_events
        where created_at >= ${from} and created_at < ${end}
          and name = 'page_view'
          and coalesce(referrer_domain, '') <> ''
        group by 1
        order by page_views desc
        limit 10
      `,
      sql<{ term: string; count: number }[]>`
        select metadata ->> 'query' as term, count(*)::int as count
        from analytics_events
        where created_at >= ${from} and created_at < ${end}
          and name = 'search'
          and coalesce(metadata ->> 'query', '') <> ''
        group by 1
        order by count desc, term
        limit 15
      `,
      sql<{ term: string; count: number }[]>`
        select metadata ->> 'query' as term, count(*)::int as count
        from analytics_events
        where created_at >= ${from} and created_at < ${end}
          and name = 'search'
          and coalesce(metadata ->> 'query', '') <> ''
          and coalesce((metadata ->> 'resultCount')::int, 0) = 0
        group by 1
        order by count desc, term
        limit 15
      `,
      sql<{ locale: string; visitors: number; page_views: number }[]>`
        select
          coalesce(nullif(locale, ''), 'unknown') as locale,
          count(distinct visitor_id)::int as visitors,
          count(*)::int as page_views
        from analytics_events
        where created_at >= ${from} and created_at < ${end}
          and name = 'page_view'
        group by 1
        order by page_views desc
      `,
      sql<{ country: string; visitors: number }[]>`
        select
          coalesce(nullif(country, ''), 'unknown') as country,
          count(distinct visitor_id)::int as visitors
        from analytics_events
        where created_at >= ${from} and created_at < ${end}
          and name = 'page_view'
        group by 1
        order by visitors desc
        limit 12
      `,
    ]);

  const kpi = kpiRows[0] ?? { page_views: 0, visitors: 0, sessions: 0 };
  const returning = returningRows[0] ?? { visitors: 0, returning: 0 };
  const retention = retentionRows[0] ?? {
    d1_eligible: 0,
    d1_retained: 0,
    d7_eligible: 0,
    d7_retained: 0,
    d30_eligible: 0,
    d30_retained: 0,
  };
  const funnel = funnelRows[0] ?? {
    viewed: 0,
    favorited: 0,
    rated: 0,
    supplemented: 0,
  };
  const itemRow = itemRows[0] ?? { viewed_items: 0, supplemented_items: 0 };
  const extra = extraRows[0] ?? {
    clicks: 0,
    impressions: 0,
    share_signups: 0,
    signups: 0,
    submits: 0,
  };

  return {
    from: range.from,
    to: range.to,
    kpi: {
      pageViews: kpi.page_views,
      visitors: kpi.visitors,
      sessions: kpi.sessions,
      visits: visitsRows[0]?.visits ?? 0,
    },
    series: fillSeries(
      range,
      seriesRows.map((row) => ({
        day: row.day,
        pageViews: row.page_views,
        visitors: row.visitors,
        sessions: row.sessions,
      })),
    ),
    returning: {
      visitors: returning.visitors,
      returning: returning.returning,
      rate: rate(returning.returning, returning.visitors),
    },
    retention: {
      d1: {
        eligible: retention.d1_eligible,
        retained: retention.d1_retained,
        rate: rate(retention.d1_retained, retention.d1_eligible),
      },
      d7: {
        eligible: retention.d7_eligible,
        retained: retention.d7_retained,
        rate: rate(retention.d7_retained, retention.d7_eligible),
      },
      d30: {
        eligible: retention.d30_eligible,
        retained: retention.d30_retained,
        rate: rate(retention.d30_retained, retention.d30_eligible),
      },
    },
    funnel: {
      viewed: funnel.viewed,
      favorited: funnel.favorited,
      rated: funnel.rated,
      supplemented: funnel.supplemented,
    },
    supplementedItems: {
      viewedItems: itemRow.viewed_items,
      supplementedItems: itemRow.supplemented_items,
      rate: rate(itemRow.supplemented_items, itemRow.viewed_items),
    },
    notifications: {
      clicks: extra.clicks,
      impressions: extra.impressions,
      rate: rate(extra.clicks, extra.impressions),
    },
    shareSignups: extra.share_signups,
    sources: sourceRows.map((row) => ({
      source: row.source,
      medium: row.medium,
      domain: row.domain,
      visitors: row.visitors,
      pageViews: row.page_views,
    })),
    externalDomains: domainRows.map((row) => ({
      domain: row.domain,
      visitors: row.visitors,
      pageViews: row.page_views,
    })),
    searchTerms: searchRows,
    zeroResultTerms: zeroRows,
    locales: localeRows.map((row) => ({
      locale: row.locale,
      visitors: row.visitors,
      pageViews: row.page_views,
    })),
    countries: countryRows,
    conversions: {
      signups: extra.signups,
      submits: extra.submits,
      signupRate: rate(extra.signups, kpi.visitors),
      submitRate: rate(extra.submits, kpi.visitors),
    },
  };
}
