import { expect, test } from "@playwright/test";
import fs from "node:fs";
import {
  USER_A,
  dbRows,
  firstPublishedItem,
  shot,
  statePath,
  uniqueSuffix,
} from "./support";

test.use({ storageState: statePath(USER_A.username) });

test.describe("条目详情、评分、收藏、评论与补充", () => {
  test("条目详情完整展示，怀旧指数可提交并修改", async ({ page }) => {
    const item = await firstPublishedItem(page);
    await page.goto(`/zh-cn/item/${item.id}`);

    await expect(page.getByRole("heading", { name: item.title })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "主介绍" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "怀旧指数" }),
    ).toBeVisible();
    await shot(page, "item-detail");

    await page.getByRole("button", { name: "评 8 星" }).click();
    await expect(page.getByText("怀旧指数已记录")).toBeVisible();
    await expect(page.getByRole("button", { name: "评 8 星" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    let rows = await dbRows<{ score: number }>(
      `select r.score from item_ratings r
       join users u on u.id = r.user_id
       where r.item_id = $1 and u.username = $2`,
      [item.id, USER_A.username],
    );
    expect(rows).toEqual([{ score: 8 }]);

    await page.getByRole("button", { name: "评 6 星" }).click();
    await expect(page.getByRole("button", { name: "评 6 星" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    rows = await dbRows<{ score: number }>(
      `select r.score from item_ratings r
       join users u on u.id = r.user_id
       where r.item_id = $1 and u.username = $2`,
      [item.id, USER_A.username],
    );
    expect(rows).toEqual([{ score: 6 }]);
    await shot(page, "item-rating-updated");
  });

  test("收藏后可在我的旧藏看到，并能取消收藏", async ({ page }) => {
    const item = await firstPublishedItem(page);
    await page.goto(`/zh-cn/item/${item.id}`);

    const favoriteButton = page.getByRole("button", { name: /收进旧藏/ });
    await expect(favoriteButton).toContainText("收进旧藏");
    await favoriteButton.click();
    await expect(
      page.getByRole("button", { name: /已收进旧藏/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await shot(page, "item-favorited");

    await page.goto("/zh-cn/me/favorites");
    await expect(page.getByText(item.title).first()).toBeVisible();
    await shot(page, "me-favorites");

    await page.goto(`/zh-cn/item/${item.id}`);
    const savedButton = page.getByRole("button", { name: /已收进旧藏/ });
    await expect(savedButton).toHaveAttribute("aria-pressed", "true");
    await savedButton.click();
    await expect(
      page.getByRole("button", { name: /收进旧藏/ }),
    ).toHaveAttribute("aria-pressed", "false");

    const rows = await dbRows<{ count: string }>(
      `select count(*)::text as count from item_favorites f
       join users u on u.id = f.user_id
       where f.item_id = $1 and u.username = $2`,
      [item.id, USER_A.username],
    );
    expect(rows).toEqual([{ count: "0" }]);
  });

  test("评论发布、展示与作者删除", async ({ page }) => {
    const item = await firstPublishedItem(page);
    const content = `E2E 评论 ${uniqueSuffix()} 这条记忆很真实`;

    await page.goto(`/zh-cn/item/${item.id}`);
    const commentForm = page.locator(
      `form[action="/api/v1/items/${item.id}/comments"]`,
    );
    await commentForm.locator('textarea[name="content"]').fill(content);
    await Promise.all([
      page.waitForURL(/#comments/),
      commentForm.getByRole("button", { name: "发表评论" }).click(),
    ]);

    const commentItem = page
      .locator("#comments li")
      .filter({ hasText: content })
      .first();
    await expect(commentItem).toBeVisible();
    await expect(commentItem.getByText(USER_A.username)).toBeVisible();
    await shot(page, "item-comment-created");

    const rows = await dbRows<{ content: string; status: string }>(
      `select c.content, c.status from comments c
       join users u on u.id = c.user_id
       where c.item_id = $1 and u.username = $2 and c.content = $3`,
      [item.id, USER_A.username, content],
    );
    expect(rows).toEqual([{ content, status: "visible" }]);

    await Promise.all([
      page.waitForURL(/commentNotice=deleted/),
      commentItem.getByRole("button", { name: "删除" }).click(),
    ]);
    await expect(page.getByText("评论已删除。")).toBeVisible();
    await expect(page.getByText(content)).toHaveCount(0);
    await shot(page, "item-comment-deleted");

    const after = await dbRows<{ status: string }>(
      `select c.status from comments c
       join users u on u.id = c.user_id
       where c.item_id = $1 and u.username = $2 and c.content = $3`,
      [item.id, USER_A.username, content],
    );
    expect(after).toEqual([{ status: "deleted" }]);
  });

  test("补充提交后进入待审核，并显示在我的补充", async ({ page }) => {
    const item = await firstPublishedItem(page);
    const content = `E2E 补充 ${uniqueSuffix()} 小时候家里也有同款`;

    await page.goto(`/zh-cn/item/${item.id}`);
    const form = page.locator(
      `form[action="/api/v1/items/${item.id}/supplements"]`,
    );
    await form.locator('textarea[name="content"]').fill(content);
    await Promise.all([
      page.waitForURL(/supplementNotice=pending/),
      form.getByRole("button", { name: "提交补充" }).click(),
    ]);
    await expect(
      page.getByText("补充已提交，管理员审核通过后会公开展示。"),
    ).toBeVisible();
    await expect(page.getByText(content)).toHaveCount(0);

    const rows = await dbRows<{ content: string; status: string; reviewed_at: string | null }>(
      `select s.content, s.status, s.reviewed_at from supplements s
       join users u on u.id = s.user_id
       where s.item_id = $1 and u.username = $2 and s.content = $3`,
      [item.id, USER_A.username, content],
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].status).toBe("hidden");
    expect(rows[0].reviewed_at).toBeNull();

    await page.goto("/zh-cn/me/supplements");
    const row = page.locator("li").filter({ hasText: content }).first();
    await expect(row).toBeVisible();
    await expect(row.getByText("待审核")).toBeVisible();
    await shot(page, "me-supplements-pending");
  });

  test("分享卡片生成、UTM 链接与 PNG 下载", async ({ page }) => {
    const item = await firstPublishedItem(page);
    await page.goto(`/zh-cn/item/${item.id}`);

    await page.getByRole("button", { name: "分享" }).click();
    const dialog = page.getByRole("dialog", { name: "分享这张卡片" });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("[data-share-preview]")).toBeVisible({
      timeout: 60_000,
    });

    const shareUrl = await dialog.locator("[data-share-url]").inputValue();
    expect(shareUrl).toContain(`/zh-cn/item/${item.id}`);
    expect(shareUrl).toContain("utm_source=share_card");
    expect(shareUrl).toContain("utm_medium=social");
    await shot(page, "item-share-card");

    await expect(dialog.locator("[data-share-download]")).toBeEnabled();
    const downloadPromise = page.waitForEvent("download", {
      timeout: 60_000,
    });
    await dialog.locator("[data-share-download]").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.png$/);
    const filePath = await download.path();
    expect(filePath).toBeTruthy();
    const stats = fs.statSync(filePath as string);
    expect(stats.size).toBeGreaterThan(10_000);

    await expect(dialog.locator("[data-share-note]")).toContainText(
      "卡片已开始下载",
    );
    await dialog.locator("[data-share-close]").click();
    await expect(dialog).toHaveCount(0);
  });
});
