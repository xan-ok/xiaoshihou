import { expect, test } from "@playwright/test";
import {
  USER_A,
  dbRows,
  shot,
  statePath,
  uniqueSuffix,
} from "./support";

test.use({ storageState: statePath(USER_A.username) });

test.describe("怀旧广场发帖与互动", () => {
  test("发帖、点赞、收藏、评论、删除评论与删除帖子", async ({ page, browser }) => {
    const suffix = uniqueSuffix();
    const title = `E2E 广场往事 ${suffix}`;
    const body = `这是一条自动化测试帖子正文 ${suffix}，用来验证广场完整互动流程。`;
    const comment = `E2E 帖子回应 ${suffix}`;

    await page.goto("/zh-cn/plaza/new");
    await expect(
      page.getByRole("heading", { name: "把这段往事摊开" }),
    ).toBeVisible();
    const form = page.locator('form[action="/api/v1/posts"]');
    await form.locator('input[name="title"]').fill(title);
    await form.locator('textarea[name="content"]').fill(body);
    await shot(page, "plaza-new-form");

    await Promise.all([
      page.waitForURL(/\/zh-cn\/plaza\/[0-9a-f-]+\?published=1/),
      form.getByRole("button", { name: "发布到广场" }).click(),
    ]);
    await expect(
      page.getByText("发布成功，已经公开在怀旧广场。"),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.getByText(body)).toBeVisible();
    const postUrl = page.url().split("?")[0];
    await shot(page, "plaza-post-detail");

    // 点赞
    const likeButton = page.getByRole("button", { name: /我也记得/ });
    await likeButton.click();
    await expect(
      page.getByRole("button", { name: /已记得/ }),
    ).toHaveAttribute("aria-pressed", "true");

    // 收藏
    const favoriteButton = page.getByRole("button", { name: /收进旧藏/ });
    await favoriteButton.click();
    await expect(
      page.getByRole("button", { name: /已收进旧藏/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await shot(page, "plaza-liked-favorited");

    const postId = postUrl.split("/").pop() as string;
    const counts = await dbRows<{ like_count: number; favorite_count: number }>(
      `select like_count, favorite_count from posts where id = $1`,
      [postId],
    );
    expect(counts[0].like_count).toBe(1);
    expect(counts[0].favorite_count).toBe(1);

    // 收藏出现在我的旧藏
    await page.goto("/zh-cn/me/favorites");
    await expect(page.getByText(title).first()).toBeVisible();
    await shot(page, "plaza-favorite-in-me");

    // 评论并删除自己的评论
    await page.goto(postUrl);
    const commentForm = page.locator(
      `form[action="/api/v1/posts/${postId}/comments"]`,
    );
    await commentForm.locator('textarea[name="content"]').fill(comment);
    await Promise.all([
      page.waitForURL(/#comments/),
      commentForm.getByRole("button", { name: "留下回应" }).click(),
    ]);
    const commentRow = page
      .locator("#comments li")
      .filter({ hasText: comment })
      .first();
    await expect(commentRow).toBeVisible();
    await shot(page, "plaza-comment-created");

    await Promise.all([
      page.waitForURL(/commentNotice=deleted/),
      commentRow.getByRole("button", { name: "删除我的评论" }).click(),
    ]);
    await expect(
      page.getByText("评论已删除，回应数已同步更新。"),
    ).toBeVisible();
    await expect(page.getByText(comment)).toHaveCount(0);

    // 作者删除自己的帖子
    await page.getByText("管理这条帖子").click();
    const deleteButton = page.getByRole("button", { name: "确认删除帖子" });
    await expect(deleteButton).toBeVisible();
    await Promise.all([
      page.waitForURL(/\/zh-cn\/plaza\?postDeleted=1/),
      deleteButton.click(),
    ]);
    await expect(
      page.getByText("帖子已删除，广场列表已同步更新。"),
    ).toBeVisible();
    await shot(page, "plaza-post-deleted");

    const status = await dbRows<{ status: string }>(
      "select status from posts where id = $1",
      [postId],
    );
    expect(status).toEqual([{ status: "deleted" }]);

    // 未登录访问已删除帖子应 404
    const guest = await browser.newContext({
      baseURL: "http://localhost:3000",
    });
    const guestPage = await guest.newPage();
    await guestPage.goto(postUrl);
    await expect(
      guestPage.getByText("ERROR CODE / 404 · MEMORY NOT FOUND"),
    ).toBeVisible();
    await guest.close();
  });
});
