import { expect, test } from "@playwright/test";
import { firstPublishedItem, shot } from "./support";

test.describe("首页、搜索与分类筛选", () => {
  test("首页展示分类与最新条目，关键词搜索命中真实条目", async ({ page }) => {
    const item = await firstPublishedItem(page);
    const keyword = item.title.slice(0, 4);

    await page.goto("/zh-cn");
    await expect(
      page.getByRole("heading", { name: "四个抽屉，随便拉开一个" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "最近入库", exact: true }),
    ).toBeVisible();
    await shot(page, "home-overview");

    const search = page.getByRole("search");
    await search.locator("#hero-search-q").fill(keyword);
    await Promise.all([
      page.waitForURL(/\/zh-cn\/search\?/),
      search.getByRole("button", { name: "翻找" }).click(),
    ]);
    await expect(page.getByText(item.title).first()).toBeVisible();
    await expect(page.getByText(/条命中/)).toBeVisible();
    await shot(page, "search-keyword-results");
  });

  test("搜索面板组合关键词、分类、地区、年代并展示结果", async ({ page }) => {
    const item = await firstPublishedItem(page);
    const decade = Math.floor(item.yearStart / 10) * 10;

    await page.goto("/zh-cn/search");
    await expect(
      page.getByRole("heading", { name: "翻箱倒柜找一找" }),
    ).toBeVisible();

    const form = page.getByRole("search");
    await form.locator('input[name="q"]').fill(item.title);
    await form.locator('select[name="category"]').selectOption(item.category);
    await form.locator('select[name="region"]').selectOption(item.region);
    await form.locator('select[name="decade"]').selectOption(String(decade));
    await Promise.all([
      page.waitForURL(/category=/),
      form.getByRole("button", { name: "搜索" }).click(),
    ]);

    await expect(page).toHaveURL(new RegExp(`category=${item.category}`));
    await expect(page).toHaveURL(new RegExp(`region=${item.region}`));
    await expect(page).toHaveURL(new RegExp(`decade=${decade}`));
    await expect(page.getByText(item.title).first()).toBeVisible();
    await shot(page, "search-combined-filters");
  });

  test("分类页可按地区和年代组合筛选", async ({ page }) => {
    const item = await firstPublishedItem(page);
    const decade = Math.floor(item.yearStart / 10) * 10;
    const regionLabel = {
      mainland: "中国大陆",
      hong_kong: "中国香港",
      taiwan: "中国台湾",
      usa: "美国",
      japan: "日本",
      uk: "英国",
      korea: "韩国",
      southeast_asia: "东南亚",
      other: "其他",
    }[item.region as string];

    await page.goto(`/zh-cn/category/${item.category}`);
    await expect(page.getByText(/共 \d+ 条已收录内容/)).toBeVisible();
    await shot(page, "category-overview");

    await page.getByRole("link", { name: regionLabel, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`region=${item.region}`));
    await page.getByRole("link", { name: `${decade}s`, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`decade=${decade}`));

    await expect(page.getByText(item.title).first()).toBeVisible();
    await shot(page, "category-region-decade-filter");

    // 清除筛选后回到完整分类列表
    await page.getByRole("link", { name: "清除筛选" }).click();
    await expect(page).toHaveURL(
      new RegExp(`/zh-cn/category/${item.category}$`),
    );
    await expect(
      page.getByRole("link", { name: `${decade}s`, exact: true }),
    ).toBeVisible();
  });

  test("搜索无结果时展示空状态并可清空条件", async ({ page }) => {
    await page.goto("/zh-cn/search?q=zzzz-not-exist-9999");
    await expect(
      page.getByRole("heading", { name: "没有找到匹配的条目" }),
    ).toBeVisible();
    await shot(page, "search-empty");
    await page.getByRole("link", { name: "清空条件重新找" }).click();
    await expect(page).toHaveURL(/\/zh-cn\/search$/);
  });

  test("分类分页可翻到下一页", async ({ page }) => {
    await page.goto("/zh-cn/category/used");
    const pagination = page.getByRole("navigation", { name: "分页" });
    await expect(pagination).toBeVisible();
    await Promise.all([
      page.waitForURL(/page=2/),
      pagination.getByRole("link", { name: "下一页 →" }).click(),
    ]);
    await expect(
      page.getByRole("navigation", { name: "分页" }).getByText(/PAGE 02/),
    ).toBeVisible();
    await shot(page, "category-pagination");
  });
});
