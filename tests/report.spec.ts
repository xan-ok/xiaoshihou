import { expect, test, type Page } from "@playwright/test";
import {
  USER_A,
  USER_B,
  dbRows,
  firstPublishedItem,
  openAs,
  shot,
  statePath,
  uniqueSuffix,
} from "./support";

test.use({ storageState: statePath(USER_A.username) });

async function submitReport(
  page: Page,
  label: string,
  detail: string,
  scope?: ReturnType<Page["locator"]>,
) {
  const root = scope ?? page;
  const details = root
    .locator("details")
    .filter({ has: page.locator("summary", { hasText: label }) })
    .first();
  await details.locator("summary").click();
  await details.locator('select[name="reason"]').selectOption("spam");
  await details.locator('textarea[name="detail"]').fill(detail);
  await Promise.all([
    page.waitForURL(/report=ok/),
    details.getByRole("button", { name: "提交举报" }).click(),
  ]);
  await expect(
    page.getByText("举报已提交，管理员会尽快处理。").first(),
  ).toBeVisible();
}

test.describe("举报条目、帖子、评论与用户", () => {
  test("四类目标均可举报，重复举报会被拒绝", async ({ page, browser }) => {
    const suffix = uniqueSuffix();
    const item = await firstPublishedItem(page);
    const postTitle = `E2E 被举报帖子 ${suffix}`;
    const commentContent = `E2E 被举报评论 ${suffix}`;

    // 用户 B 创建一条帖子和一条条目评论，作为 A 的举报目标。
    const { context: contextB, page: pageB } = await openAs(browser, USER_B);
    await pageB.goto("/zh-cn/plaza/new");
    const postForm = pageB.locator('form[action="/api/v1/posts"]');
    await postForm.locator('input[name="title"]').fill(postTitle);
    await postForm
      .locator('textarea[name="content"]')
      .fill("这是自动化测试用来被举报的帖子正文。");
    await Promise.all([
      pageB.waitForURL(/\/zh-cn\/plaza\/[0-9a-f-]+\?published=1/),
      postForm.getByRole("button", { name: "发布到广场" }).click(),
    ]);
    const postUrl = pageB.url().split("?")[0];

    await pageB.goto(`/zh-cn/item/${item.id}`);
    const itemCommentForm = pageB.locator(
      `form[action="/api/v1/items/${item.id}/comments"]`,
    );
    await itemCommentForm
      .locator('textarea[name="content"]')
      .fill(commentContent);
    await Promise.all([
      pageB.waitForURL(/#comments/),
      itemCommentForm.getByRole("button", { name: "发表评论" }).click(),
    ]);
    await contextB.close();

    // 1. 举报条目
    await page.goto(`/zh-cn/item/${item.id}`);
    await submitReport(page, "举报条目", "E2E 条目举报说明");
    await shot(page, "report-item-success");

    // 2. 举报条目下的评论（先回到干净 URL，确保等待的是新一次提交）
    await page.goto(`/zh-cn/item/${item.id}`);
    const commentRow = page
      .locator("#comments li")
      .filter({ hasText: commentContent })
      .first();
    await submitReport(page, "举报评论", "E2E 评论举报说明", commentRow);
    await shot(page, "report-comment-success");

    // 3. 举报帖子
    await page.goto(postUrl);
    await submitReport(page, "举报帖子", "E2E 帖子举报说明");
    await shot(page, "report-post-success");

    // 4. 举报用户
    await page.goto(`/zh-cn/u/${USER_B.username}`);
    await expect(
      page.getByRole("heading", { name: USER_B.username }),
    ).toBeVisible();
    await submitReport(page, "举报用户", "E2E 用户举报说明");
    await shot(page, "report-user-success");

    const rows = await dbRows<{ target_type: string; reason: string }>(
      `select r.target_type, r.reason from reports r
       join users u on u.id = r.reporter_id
       where u.username = $1
       order by r.target_type`,
      [USER_A.username],
    );
    expect(rows.map((row) => row.target_type).sort()).toEqual([
      "item",
      "item_comment",
      "post",
      "user",
    ]);
    expect(rows.every((row) => row.reason === "spam")).toBe(true);

    // 同一内容重复举报会提示已举报
    await page.goto(`/zh-cn/item/${item.id}`);
    const itemReport = page
      .locator("details")
      .filter({ has: page.locator("summary", { hasText: "举报条目" }) })
      .first();
    await itemReport.locator("summary").click();
    await itemReport.locator('select[name="reason"]').selectOption("abuse");
    await itemReport
      .locator('textarea[name="detail"]')
      .fill("E2E 重复举报说明");
    await Promise.all([
      page.waitForURL(/reportError=/),
      itemReport.getByRole("button", { name: "提交举报" }).click(),
    ]);
    await expect(page.locator('p[role="alert"]')).toContainText(
      "你已举报过该内容，请等待处理",
    );
  });
});
