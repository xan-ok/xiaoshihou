import { expect, test } from "@playwright/test";
import {
  USER_A,
  dbRows,
  shot,
  statePath,
  uniqueSuffix,
} from "./support";

test.use({ storageState: statePath(USER_A.username) });

test.describe("个人中心与资料编辑", () => {
  test("个人资料可修改介绍与生日并持久化", async ({ page }) => {
    const bio = `E2E 个人介绍 ${uniqueSuffix()}，喜欢收集老物件。`;

    await page.goto("/zh-cn/me");
    await expect(
      page.getByRole("heading", { name: USER_A.username }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "我的档案标签" }),
    ).toBeVisible();
    await shot(page, "me-profile");

    await page.getByRole("button", { name: "添加介绍" }).click();
    await page.locator("#profile-bio").fill(bio);
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByText("个人介绍已保存")).toBeVisible();
    await expect(page.getByText(bio)).toBeVisible();

    await page.getByRole("button", { name: "填写生日" }).click();
    await page.locator("#profile-birthday").fill("1988-06-01");
    await page.getByRole("button", { name: "保存生日" }).click();
    await expect(
      page.getByText("生日已保存，年代标签已更新"),
    ).toBeVisible();
    await shot(page, "me-profile-edited");

    await page.reload();
    await expect(page.getByText(bio)).toBeVisible();

    const rows = await dbRows<{ bio: string; birthday: string }>(
      "select bio, to_char(birthday, 'YYYY-MM-DD') as birthday from users where username = $1",
      [USER_A.username],
    );
    expect(rows[0].bio).toBe(bio);
    expect(rows[0].birthday).toBe("1988-06-01");
  });

  test("个人中心各子页面均可打开并展示对应内容", async ({ page }) => {
    const pages: { path: string; heading: string; shot: string }[] = [
      { path: "/zh-cn/me/submissions", heading: "我的投稿", shot: "me-submissions" },
      { path: "/zh-cn/me/posts", heading: "我的帖子", shot: "me-posts" },
      { path: "/zh-cn/me/favorites", heading: "旧藏", shot: "me-favorites-page" },
      { path: "/zh-cn/me/supplements", heading: "我的补充", shot: "me-supplements" },
      { path: "/zh-cn/me/comments", heading: "我的评论", shot: "me-comments" },
      { path: "/zh-cn/me/inbox", heading: "收件箱", shot: "me-inbox" },
    ];

    for (const entry of pages) {
      await page.goto(entry.path);
      await expect(
        page.getByRole("heading", { name: new RegExp(entry.heading) }).first(),
      ).toBeVisible();
      await shot(page, entry.shot);
    }
  });

  test("头像菜单可跳转到个人中心子页面", async ({ page }) => {
    await page.goto("/zh-cn");
    await page.getByRole("button", { name: /账号菜单/ }).click();
    await Promise.all([
      page.waitForURL(/\/zh-cn\/me\/posts/),
      page.getByRole("menuitem", { name: "我的帖子" }).click(),
    ]);
    await expect(
      page.getByRole("heading", { name: /我的帖子/ }),
    ).toBeVisible();

    await page.getByRole("button", { name: /账号菜单/ }).click();
    await Promise.all([
      page.waitForURL(/\/zh-cn\/me\/comments/),
      page.getByRole("menuitem", { name: "我的评论" }).click(),
    ]);
    await expect(
      page.getByRole("heading", { name: /我的评论/ }),
    ).toBeVisible();
  });
});
