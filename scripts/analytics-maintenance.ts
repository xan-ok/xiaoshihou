import "dotenv/config";
import { sql } from "../db";

/**
 * 每日聚合 + 原始事件清理。
 * - 把最近 90 天的原始事件按天汇总进 analytics_daily（可重复执行，覆盖更新）
 * - 删除 90 天前的原始事件；聚合数据长期保留
 */
const METRICS = [
  "page_view",
  "visitors",
  "sessions",
  "visits",
  "item_view",
  "favorite",
  "rating",
  "supplement",
  "submit",
  "signup",
  "notification_click",
  "inbox_view",
  "search",
] as const;

type DailyRow = Record<string, string | number>;

async function rollup() {
  const rows = await sql<DailyRow[]>`
    select
      to_char((created_at at time zone 'Asia/Shanghai')::date, 'YYYY-MM-DD') as day,
      count(*) filter (where name = 'page_view')::int as page_view,
      count(distinct visitor_id)::int as visitors,
      count(distinct session_id)::int as sessions,
      count(distinct session_id)::int as visits,
      count(*) filter (where name = 'item_view')::int as item_view,
      count(*) filter (where name = 'favorite')::int as favorite,
      count(*) filter (where name = 'rating')::int as rating,
      count(*) filter (where name = 'supplement')::int as supplement,
      count(*) filter (where name = 'submit')::int as submit,
      count(*) filter (where name = 'signup')::int as signup,
      count(*) filter (where name = 'notification_click')::int as notification_click,
      count(*) filter (where name = 'inbox_view')::int as inbox_view,
      count(*) filter (where name = 'search')::int as search
    from analytics_events
    where created_at >= now() - interval '90 days'
    group by 1
  `;

  for (const row of rows) {
    for (const metric of METRICS) {
      await sql`
        insert into analytics_daily (day, metric, dimension, value, updated_at)
        values (${row.day}::date, ${metric}, '', ${Number(row[metric] ?? 0)}, now())
        on conflict (day, metric, dimension)
        do update set value = excluded.value, updated_at = now()
      `;
    }
  }

  return rows.length;
}

async function cleanup() {
  const [row] = await sql<{ deleted: number }[]>`
    with removed as (
      delete from analytics_events
      where created_at < now() - interval '90 days'
      returning 1
    )
    select count(*)::int as deleted from removed
  `;
  return row?.deleted ?? 0;
}

async function main() {
  const days = await rollup();
  const deleted = await cleanup();
  console.log(
    `[analytics] 聚合 ${days} 天；清理 90 天前原始事件 ${deleted} 条。`,
  );
}

main()
  .catch((error) => {
    console.error("[analytics] 维护失败", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sql.end({ timeout: 5 });
  });
