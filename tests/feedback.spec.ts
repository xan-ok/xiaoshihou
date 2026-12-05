import { expect, test } from "@playwright/test";
import {
  USER_A,
  dbRows,
  openAs,
  shot,
  uniqueSuffix,
} from "./support";

test.describe("用户反馈提交", () => {
  test("游客可提交反馈并写入数据库", async ({ browser }) => {
    const suffix = uniqueSuffix();
    const content = `E2E 游客反馈 ${suffix}：详情页图片加载正常，但希望增加导出按钮。`;
    const email = `e2e_guest_${suffix}@example.com`;

    const context = await browser.newContext({
      baseURL: "http://localhost:3000",
      extraHTTPHeaders: {
        "x-forwarded-for": `10.${Number(suffix.slice(-2)) || 1}.7.7`,
      },
    });
    const page = await context.newPage();
    await page.goto("/zh-cn/feedback");
    await expect(
      page.getByRole("heading", { name: "告诉我们哪里不对" }),
    ).toBeVisible();

    const form = page.locator('form[action="/api/v1/feedback"]');
    await form.locator('select[name="type"]').selectOption("suggestion");
    await form.locator('textarea[name="content"]').fill(content);
    await form.locator('input[name="contactEmail"]').fill(email);
    await shot(page, "feedback-form");

    await Promise.all([
      page.waitForURL(/submitted=/),
      form.getByRole("button", { name: "提交反馈" }).click(),
    ]);
    await expect(
      page.getByText("反馈已提交。感谢你帮助这份档案变得更完整。"),
    ).toBeVisible();
    await shot(page, "feedback-submitted");

    const rows = await dbRows<{
      user_id: string | null;
      type: string;
      content: string;
      contact_email: string | null;
    }>(
      `select user_id, type, content, contact_email from feedback
       where content = $1`,
      [content],
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      user_id: null,
      type: "suggestion",
      content,
      contact_email: email,
    });
    await context.close();
  });

  test("登录用户反馈会关联账号", async ({ browser }) => {
    const suffix = uniqueSuffix();
    const content = `E2E 登录用户反馈 ${suffix}：广场发帖流程顺畅。`;
    const { context, page } = await openAs(browser, USER_A);

    await page.goto("/zh-cn/feedback");
    const form = page.locator('form[action="/api/v1/feedback"]');
    await form.locator('select[name="type"]').selectOption("other");
    await form.locator('textarea[name="content"]').fill(content);
    await Promise.all([
      page.waitForURL(/submitted=/),
      form.getByRole("button", { name: "提交反馈" }).click(),
    ]);
    await expect(
      page.getByText("反馈已提交。感谢你帮助这份档案变得更完整。"),
    ).toBeVisible();

    const rows = await dbRows<{ username: string; type: string }>(
      `select u.username, f.type from feedback f
       join users u on u.id = f.user_id
       where f.content = $1`,
      [content],
    );
    expect(rows).toEqual([{ username: USER_A.username, type: "other" }]);
    await context.close();
  });
});
