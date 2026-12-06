import { expect, test } from "@playwright/test";
import {
  ADMIN_STATE,
  createFeedback,
} from "./admin-support";
import {
  USER_A,
  dbRows,
  dbExec,
  openAs,
  shot,
  uniqueSuffix,
} from "./support";

const forwardedIp = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(
  Math.random() * 200,
)}.202`;

test.use({
  storageState: ADMIN_STATE,
  extraHTTPHeaders: { "x-forwarded-for": forwardedIp },
});

test.describe("后台反馈与站内信", () => {
  test("反馈状态可按待处理、处理中、已处理流转", async ({ page }) => {
    const suffix = uniqueSuffix();
    const content = `E2E 后台反馈 ${suffix}：希望增加夜间模式。`;
    const feedbackId = await createFeedback({
      author: USER_A.username,
      type: "suggestion",
      content,
    });

    await page.goto("/zh-cn/admin/feedback?status=all");
    await expect(
      page.getByRole("heading", { name: "用户反馈" }),
    ).toBeVisible();
    const row = () => page.locator("li").filter({ hasText: content }).first();

    await Promise.all([
      page.waitForURL(/updated=processing/),
      row().getByRole("button", { name: "标记处理中" }).click(),
    ]);
    await expect(
      page.getByText("反馈状态已更新为「处理中」。"),
    ).toBeVisible();
    await shot(page, "admin-feedback-processing");

    await page.goto("/zh-cn/admin/feedback?status=all");
    await Promise.all([
      page.waitForURL(/updated=resolved/),
      row().getByRole("button", { name: "标记已处理" }).click(),
    ]);
    await expect(
      page.getByText("反馈状态已更新为「已处理」。"),
    ).toBeVisible();
    await shot(page, "admin-feedback-resolved");

    const [resolved] = await dbRows<{
      status: string;
      handled_at: string | null;
      handled_by: string | null;
    }>(
      `select status, handled_at, handled_by from feedback where id = $1`,
      [feedbackId],
    );
    expect(resolved.status).toBe("resolved");
    expect(resolved.handled_at).not.toBeNull();
    expect(resolved.handled_by).not.toBeNull();

    await page.goto("/zh-cn/admin/feedback?status=all");
    await Promise.all([
      page.waitForURL(/updated=pending/),
      row().getByRole("button", { name: "重新打开" }).click(),
    ]);
    const [reopened] = await dbRows<{ status: string }>(
      `select status from feedback where id = $1`,
      [feedbackId],
    );
    expect(reopened.status).toBe("pending");
  });

  test("站内信单发与全站广播均写入收件箱", async ({ page, browser }) => {
    const suffix = uniqueSuffix();
    const singleTitle = `E2E 单发站内信 ${suffix}`;
    const broadcastTitle = `E2E 全站广播 ${suffix}`;

    await page.goto("/zh-cn/admin/messages");
    await expect(
      page.getByRole("heading", { name: "站内信" }),
    ).toBeVisible();

    await page.locator('input[name="username"]').fill(USER_A.username);
    await page.locator('input[name="title"]').fill(singleTitle);
    await page
      .locator('textarea[name="content"]')
      .fill("E2E 单发站内信正文，用于验证后台发送流程。");
    await Promise.all([
      page.waitForURL(/sent=single/),
      page.getByRole("button", { name: "发送站内信" }).click(),
    ]);
    await expect(
      page.getByText(`已发送给 ${USER_A.username}。`),
    ).toBeVisible();
    await shot(page, "admin-message-single");

    const singleRows = await dbRows<{ count: string }>(
      `select count(*)::text as count from user_messages m
       join users u on u.id = m.user_id
       where u.username = $1 and m.title = $2`,
      [USER_A.username, singleTitle],
    );
    expect(singleRows[0].count).toBe("1");

    await page.getByRole("radio", { name: "全站广播" }).check();
    await page.locator('input[name="title"]').fill(broadcastTitle);
    await page
      .locator('textarea[name="content"]')
      .fill("E2E 全站广播正文，发送给所有未注销、未封禁用户。");
    await Promise.all([
      page.waitForURL(/sent=broadcast/),
      page.getByRole("button", { name: "发送站内信" }).click(),
    ]);
    await expect(page.getByText(/已全站广播，共发送给 \d+ 位未注销用户。/)).toBeVisible();
    await shot(page, "admin-message-broadcast");

    const [activeUsers] = await dbRows<{ count: string }>(
      `select count(*)::text as count from users
       where deleted_at is null and banned_at is null`,
    );
    const [broadcastRows] = await dbRows<{ count: string }>(
      `select count(*)::text as count from user_messages
       where title = $1 and is_broadcast = true`,
      [broadcastTitle],
    );
    expect(broadcastRows.count).toBe(activeUsers.count);

    const { context, page: inboxPage } = await openAs(browser, USER_A);
    await inboxPage.goto("/zh-cn/me/inbox?tab=system");
    await expect(inboxPage.getByText(singleTitle)).toBeVisible();
    await expect(inboxPage.getByText(broadcastTitle)).toBeVisible();
    await shot(inboxPage, "admin-message-inbox");
    await context.close();

    // 即时清理，避免影响后续收件箱用例对未读数的断言。
    await dbExec(`delete from user_messages where title in ($1, $2)`, [
      singleTitle,
      broadcastTitle,
    ]);
  });
});
