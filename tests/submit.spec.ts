import { expect, test } from "@playwright/test";
import {
  USER_A,
  dbRows,
  shot,
  statePath,
  uniqueSuffix,
} from "./support";

test.use({ storageState: statePath(USER_A.username) });

test.describe("投稿与待审状态", () => {
  test("登录用户可提交条目，进入我的投稿并显示待审核", async ({ page }) => {
    const title = `E2E 老物件 ${uniqueSuffix()}`;
    const content = "这是一条自动化测试提交的主介绍，用于验证待审核流程。";

    await page.goto("/zh-cn/submit");
    await expect(
      page.getByRole("heading", { name: "添加一个老物件" }),
    ).toBeVisible();

    const form = page.locator('form[action="/api/v1/items"]');
    await form.locator('input[name="title"]').fill(title);
    await form.locator('select[name="category"]').selectOption("eat");
    await form.locator('select[name="region"]').selectOption("mainland");
    await form.locator('input[name="aliases"]').fill("E2E别名");
    await form.locator('input[name="yearStart"]').fill("1985");
    await form.locator('input[name="yearEnd"]').fill("1992");
    await form.locator('input[name="summary"]').fill("自动化测试摘要");
    await form.locator('textarea[name="content"]').fill(content);
    await form.locator('input[name="tags"]').fill("E2E,测试");
    await shot(page, "submit-form");

    await Promise.all([
      page.waitForURL(/\/zh-cn\/me\/submissions\?submitted=pending/),
      form.getByRole("button", { name: "提交待审核" }).click(),
    ]);

    await expect(
      page.getByText("投稿已提交，管理员审核通过后才会公开。"),
    ).toBeVisible();
    const row = page.locator("li").filter({ hasText: title }).first();
    await expect(row).toBeVisible();
    await expect(row.getByText("待审核")).toBeVisible();
    await shot(page, "me-submissions-pending");

    const rows = await dbRows<{
      id: string;
      status: string;
      username: string;
      content: string;
    }>(
      `select i.id, i.status, u.username, i.content from items i
       join users u on u.id = i.created_by
       where i.title = $1 and u.username = $2`,
      [title, USER_A.username],
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      status: "pending",
      username: USER_A.username,
      content,
    });
  });
});
