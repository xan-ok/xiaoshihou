import { expect, test } from "@playwright/test";
import { openAdmin } from "./admin-support";
import { BASE_URL, dbExec, dbRows } from "./support";

/**
 * 埋点与看板 e2e：
 * 1. collect API 匿名写库、UTM / referrer 归因、管理员排除；
 * 2. 真实页面浏览触发 page_view / search；
 * 3. 固定历史事件驱动看板，逐项核对指标口径。
 */

const ITEM_A = "11111111-1111-4111-8111-111111111111";
const ITEM_B = "22222222-2222-4222-8222-222222222222";
const ITEM_C = "33333333-3333-4333-8333-333333333333";

function shanghaiToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDays(day: string, delta: number) {
  const [year, month, date] = day.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, date) + delta * 86400000);
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-${String(next.getUTCDate()).padStart(2, "0")}`;
}

type SeedEvent = {
  visitor: string;
  session: string;
  name: string;
  day: string;
  path?: string;
  locale?: string;
  country?: string;
  referrerDomain?: string;
  utmSource?: string;
  utmMedium?: string;
  itemId?: string;
  metadata?: Record<string, unknown>;
};

async function seedEvent(event: SeedEvent) {
  await dbExec(
    `insert into analytics_events
       (visitor_id, session_id, name, path, locale, country, referrer_domain,
        utm_source, utm_medium, item_id, metadata, created_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::text::jsonb, $12)`,
    [
      event.visitor,
      event.session,
      event.name,
      event.path ?? "/e2e-seed",
      event.locale ?? "zh-cn",
      event.country ?? "CN",
      event.referrerDomain ?? null,
      event.utmSource ?? null,
      event.utmMedium ?? null,
      event.itemId ?? null,
      JSON.stringify(event.metadata ?? {}),
      `${event.day}T10:00:00+08:00`,
    ],
  );
}

async function eventCount(path: string) {
  const [row] = await dbRows<{ count: number }>(
    `select count(*)::int as count from analytics_events where path = $1`,
    [path],
  );
  return row?.count ?? 0;
}

test.describe("analytics collection and admin dashboard", () => {
  const today = shanghaiToday();
  const d0 = addDays(today, -40);
  const d1 = addDays(today, -39);
  const d7 = addDays(today, -33);
  const d30 = addDays(today, -10);
  const dE = addDays(today, -6);
  const to = addDays(today, -5);

  test.beforeAll(async () => {
    await dbExec(`delete from analytics_events where visitor_id like 'e2e-av-%'`);

    const v1 = "e2e-av-1";
    const v2 = "e2e-av-2";
    const v3 = "e2e-av-3";
    const v4 = "e2e-av-4";
    const v5 = "e2e-av-5";

    // V1：首访 d0，d1 / d7 / d30 / dE 回访，用于留存与回访率。
    await seedEvent({ visitor: v1, session: "s1", name: "page_view", day: d0 });
    await seedEvent({
      visitor: v1,
      session: "s1",
      name: "item_view",
      day: d0,
      itemId: ITEM_A,
    });
    await seedEvent({
      visitor: v1,
      session: "s1",
      name: "favorite",
      day: d0,
      itemId: ITEM_A,
    });
    await seedEvent({
      visitor: v1,
      session: "s1",
      name: "rating",
      day: d0,
      itemId: ITEM_A,
      metadata: { score: 9 },
    });
    await seedEvent({ visitor: v1, session: "s2", name: "page_view", day: d1 });
    await seedEvent({ visitor: v1, session: "s3", name: "page_view", day: d7 });
    await seedEvent({ visitor: v1, session: "s4", name: "page_view", day: d30 });
    await seedEvent({ visitor: v1, session: "s9", name: "page_view", day: dE });

    // V2：漏斗收藏 / 评分 / 补充，零结果搜索。
    await seedEvent({ visitor: v2, session: "s5", name: "page_view", day: d0 });
    await seedEvent({
      visitor: v2,
      session: "s5",
      name: "item_view",
      day: d0,
      itemId: ITEM_B,
    });
    await seedEvent({
      visitor: v2,
      session: "s5",
      name: "favorite",
      day: d0,
      itemId: ITEM_B,
    });
    await seedEvent({
      visitor: v2,
      session: "s5",
      name: "rating",
      day: d0,
      itemId: ITEM_B,
      metadata: { score: 6 },
    });
    await seedEvent({
      visitor: v2,
      session: "s5",
      name: "supplement",
      day: d0,
      itemId: ITEM_B,
    });
    await seedEvent({
      visitor: v2,
      session: "s5",
      name: "search",
      day: d0,
      metadata: { query: "搪瓷缸", resultCount: 0, hasResults: false },
    });

    // V3：只看不互动。
    await seedEvent({ visitor: v3, session: "s6", name: "page_view", day: d7 });
    await seedEvent({
      visitor: v3,
      session: "s6",
      name: "item_view",
      day: d7,
      itemId: ITEM_A,
    });

    // V4：分享卡片回流注册、投稿、通知点击与收件箱展示。
    await seedEvent({
      visitor: v4,
      session: "s7",
      name: "page_view",
      day: d30,
      locale: "zh-tw",
      country: "HK",
      utmSource: "share_card",
      utmMedium: "social",
    });
    await seedEvent({
      visitor: v4,
      session: "s7",
      name: "signup",
      day: d30,
      locale: "zh-tw",
      country: "HK",
      utmSource: "share_card",
      utmMedium: "social",
    });
    await seedEvent({
      visitor: v4,
      session: "s7",
      name: "submit",
      day: d30,
      itemId: ITEM_C,
      locale: "zh-tw",
      country: "HK",
    });
    await seedEvent({
      visitor: v4,
      session: "s7",
      name: "notification_click",
      day: d30,
      locale: "zh-tw",
      country: "HK",
    });
    await seedEvent({
      visitor: v4,
      session: "s7",
      name: "inbox_view",
      day: d30,
      locale: "zh-tw",
      country: "HK",
      metadata: { impressions: 5, unread: 2 },
    });

    // V5：外部来源与英文界面。
    await seedEvent({
      visitor: v5,
      session: "s8",
      name: "page_view",
      day: d0,
      locale: "en",
      country: "US",
      referrerDomain: "google.com",
      utmSource: "google",
      utmMedium: "cpc",
    });
    await seedEvent({
      visitor: v5,
      session: "s8",
      name: "search",
      day: d0,
      locale: "en",
      country: "US",
      metadata: { query: "冰棍", resultCount: 3, hasResults: true },
    });
  });

  test.afterAll(async () => {
    await dbExec(`delete from analytics_events where visitor_id like 'e2e-av-%'`);
    await dbExec(`delete from analytics_events where path like '/e2e-analytics%'`);
    await dbExec(
      `delete from analytics_events where path like '/zh-cn/search?q=e2e%'`,
    );
  });

  test("collect API writes anonymous events with attribution and skips admins", async ({
    playwright,
    browser,
  }) => {
    const context = await playwright.request.newContext({ baseURL: BASE_URL });
    try {
      const response = await context.post("/api/v1/analytics/collect", {
        data: {
          name: "page_view",
          path: "/e2e-analytics-write",
          locale: "zh-cn",
          referrer: "https://example.com/post/1",
          utmSource: "share_card",
          utmMedium: "social",
          metadata: { from: "e2e" },
        },
      });
      expect(response.status()).toBe(204);

      const cookies = (await context.storageState()).cookies;
      expect(cookies.some((cookie) => cookie.name === "xs_vid")).toBeTruthy();
      expect(cookies.some((cookie) => cookie.name === "xs_sid")).toBeTruthy();
      expect(cookies.some((cookie) => cookie.name === "xs_attr")).toBeTruthy();

      await expect
        .poll(() => eventCount("/e2e-analytics-write"), { timeout: 8000 })
        .toBe(1);

      const [row] = await dbRows<{
        visitor_id: string;
        name: string;
        locale: string;
        utm_source: string | null;
        utm_medium: string | null;
        referrer_domain: string | null;
        metadata: Record<string, unknown>;
        country: string | null;
      }>(
        `select visitor_id, name, locale, utm_source, utm_medium,
                referrer_domain, metadata, country
         from analytics_events where path = $1 limit 1`,
        ["/e2e-analytics-write"],
      );
      expect(row.visitor_id).toMatch(/^[0-9a-f]{32}$/);
      expect(row.name).toBe("page_view");
      expect(row.locale).toBe("zh-cn");
      expect(row.utm_source).toBe("share_card");
      expect(row.utm_medium).toBe("social");
      expect(row.referrer_domain).toBe("example.com");
      expect(row.metadata).toEqual({ from: "e2e" });
      expect(row.country).toBeNull();
    } finally {
      await context.dispose();
    }

    // 管理员会话仍可调用，但不会写入。
    const admin = await openAdmin(browser);
    try {
      const response = await admin.page.request.post(
        "/api/v1/analytics/collect",
        {
          data: {
            name: "page_view",
            path: "/e2e-analytics-admin",
            locale: "zh-cn",
          },
        },
      );
      expect(response.status()).toBe(204);
      await admin.page.waitForTimeout(1500);
      expect(await eventCount("/e2e-analytics-admin")).toBe(0);
    } finally {
      await admin.context.close();
    }
  });

  test("real page navigation sends page_view and search events", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      baseURL: BASE_URL,
      locale: "zh-CN",
    });
    const page = await context.newPage();
    try {
      await page.goto(
        "/zh-cn/search?q=e2e%E5%9F%8B%E7%82%B9%E8%AF%8D",
        { waitUntil: "networkidle" },
      );

      await expect
        .poll(
          async () => {
            const [row] = await dbRows<{ count: number }>(
              `select count(*)::int as count from analytics_events
               where path like '/zh-cn/search?q=e2e%' and name = 'page_view'`,
            );
            return row?.count ?? 0;
          },
          { timeout: 10000 },
        )
        .toBeGreaterThan(0);

      await expect
        .poll(
          async () => {
            const [row] = await dbRows<{ count: number }>(
              `select count(*)::int as count from analytics_events
               where name = 'search'
                 and metadata ->> 'query' = 'e2e埋点词'`,
            );
            return row?.count ?? 0;
          },
          { timeout: 10000 },
        )
        .toBeGreaterThan(0);
    } finally {
      await context.close();
    }
  });

  test("admin dashboard shows correct metrics for a fixed range", async ({
    browser,
  }) => {
    const admin = await openAdmin(browser);
    try {
      await admin.page.goto(
        `/zh-cn/admin/analytics?range=custom&from=${d0}&to=${to}`,
        { waitUntil: "networkidle" },
      );

      await expect(admin.page.getByTestId("analytics-kpi-pv")).toHaveText("9");
      await expect(admin.page.getByTestId("analytics-kpi-uv")).toHaveText("5");
      await expect(
        admin.page.getByTestId("analytics-kpi-sessions"),
      ).toHaveText("9");
      await expect(admin.page.getByTestId("analytics-kpi-visits")).toHaveText(
        "9",
      );

      await expect(admin.page.getByTestId("analytics-returning")).toHaveText(
        "50%",
      );
      await expect(admin.page.getByTestId("analytics-d1")).toHaveText("20%");
      await expect(admin.page.getByTestId("analytics-d7")).toHaveText("25%");
      await expect(admin.page.getByTestId("analytics-d30")).toHaveText("33.3%");

      await expect(
        admin.page.getByTestId("analytics-funnel-viewed"),
      ).toHaveText("3");
      await expect(
        admin.page.getByTestId("analytics-funnel-favorited"),
      ).toHaveText("2");
      await expect(
        admin.page.getByTestId("analytics-funnel-rated"),
      ).toHaveText("2");
      await expect(
        admin.page.getByTestId("analytics-funnel-supplemented"),
      ).toHaveText("1");
      await expect(
        admin.page.getByTestId("analytics-supplement-ratio"),
      ).toHaveText("50%");

      await expect(
        admin.page.getByTestId("analytics-notification-rate"),
      ).toHaveText("20%");
      await expect(
        admin.page.getByTestId("analytics-share-signups"),
      ).toHaveText("1");

      await expect(
        admin.page.getByTestId("analytics-signup-conversion"),
      ).toHaveText("20%");
      await expect(
        admin.page.getByTestId("analytics-submit-conversion"),
      ).toHaveText("20%");

      const sources = admin.page.getByTestId("analytics-sources");
      await expect(sources).toContainText("share_card");
      await expect(sources).toContainText("google");
      await expect(sources).toContainText("direct");
      await expect(admin.page.getByTestId("analytics-external")).toContainText(
        "google.com",
      );
      await expect(
        admin.page.getByTestId("analytics-search-terms"),
      ).toContainText("搪瓷缸");
      await expect(
        admin.page.getByTestId("analytics-zero-terms"),
      ).toContainText("搪瓷缸");
      await expect(admin.page.getByTestId("analytics-locales")).toContainText(
        "zh-cn",
      );
      await expect(admin.page.getByTestId("analytics-countries")).toContainText(
        "CN",
      );
      await expect(admin.page.getByTestId("analytics-chart")).toBeVisible();

      // 四端可用：不出现横向页面滚动。
      for (const width of [1440, 1024, 768, 375]) {
        await admin.page.setViewportSize({ width, height: 900 });
        const overflow = await admin.page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `viewport ${width}`).toBeLessThanOrEqual(1);
      }
    } finally {
      await admin.context.close();
    }
  });
});
