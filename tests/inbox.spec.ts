import { expect, test } from "@playwright/test";
import {
  USER_A,
  dbExec,
  dbRows,
  shot,
  statePath,
  uniqueSuffix,
} from "./support";

test.use({ storageState: statePath(USER_A.username) });

test.describe("站内信未读与已读", () => {
  test("未读数量展示，逐条已读与全部已读", async ({ page }) => {
    const suffix = uniqueSuffix();
    const titleOne = `E2E 站内信一 ${suffix}`;
    const titleTwo = `E2E 站内信二 ${suffix}`;

    await dbExec(
      `insert into user_messages (user_id, title, content)
       select id, $1, $2 from users where username = $3`,
      [titleOne, "第一封自动化测试站内信。", USER_A.username],
    );
    await dbExec(
      `insert into user_messages (user_id, title, content)
       select id, $1, $2 from users where username = $3`,
      [titleTwo, "第二封自动化测试站内信。", USER_A.username],
    );

    await page.goto("/zh-cn/me");
    await page.getByRole("button", { name: /账号菜单/ }).click();
    const inboxItem = page.getByRole("menuitem", { name: /收件箱/ });
    await expect(inboxItem).toContainText("2");
    await shot(page, "inbox-menu-badge");

    await Promise.all([
      page.waitForURL(/\/zh-cn\/me\/inbox/),
      inboxItem.click(),
    ]);
    await expect(page.getByText("未读 2 封 · 共 2 封")).toBeVisible();
    await expect(page.getByText(titleOne)).toBeVisible();
    await expect(page.getByText(titleTwo)).toBeVisible();
    await shot(page, "inbox-unread");

    const firstRow = page.locator("li").filter({ hasText: titleOne }).first();
    await Promise.all([
      page.waitForURL(/inbox=read/),
      firstRow.getByRole("button", { name: "标记已读" }).click(),
    ]);
    await expect(page.getByText("已标记为已读。")).toBeVisible();
    await expect(page.getByText("未读 1 封 · 共 2 封")).toBeVisible();
    await shot(page, "inbox-one-read");

    await Promise.all([
      page.waitForURL(/inbox=allread/),
      page.getByRole("button", { name: "全部标为已读" }).click(),
    ]);
    await expect(
      page.getByText("全部站内信已标记为已读。"),
    ).toBeVisible();
    await expect(page.getByText("未读 0 封 · 共 2 封")).toBeVisible();
    await expect(page.getByText("未读", { exact: true })).toHaveCount(0);
    await shot(page, "inbox-all-read");

    const rows = await dbRows<{ read_at: string | null }>(
      `select m.read_at from user_messages m
       join users u on u.id = m.user_id
       where u.username = $1 and m.title in ($2, $3)`,
      [USER_A.username, titleOne, titleTwo],
    );
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row.read_at).not.toBeNull();
    }

    await page.reload();
    await page.getByRole("button", { name: /账号菜单/ }).click();
    const inboxAfter = page.getByRole("menuitem", { name: /收件箱/ });
    await expect(inboxAfter).not.toContainText("2");
  });
});
