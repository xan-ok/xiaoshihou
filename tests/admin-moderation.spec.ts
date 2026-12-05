import { expect, test } from "@playwright/test";
import {
  ADMIN_STATE,
  createComment,
  createItem,
  createPost,
  createReport,
  createSupplement,
  createUserFrom,
  userBannedAt,
} from "./admin-support";
import {
  BASE_URL,
  USER_A,
  USER_B,
  dbRows,
  shot,
  uniqueSuffix,
} from "./support";
import { TEST_PASSWORD } from "./test-users";

const forwardedIp = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(
  Math.random() * 200,
)}.201`;

test.use({
  storageState: ADMIN_STATE,
  extraHTTPHeaders: { "x-forwarded-for": forwardedIp },
});

test.describe("后台内容审核与处置", () => {
  test("补充审核：通过后公开，拒绝后保持隐藏", async ({ page }) => {
    const suffix = uniqueSuffix();
    const itemId = await createItem({
      title: `E2E 补充审核条目 ${suffix}`,
      creator: USER_A.username,
      status: "published",
    });
    const approveContent = `E2E 待通过补充 ${suffix}`;
    const rejectContent = `E2E 待拒绝补充 ${suffix}`;
    await createSupplement({
      itemId,
      author: USER_A.username,
      content: approveContent,
    });
    await createSupplement({
      itemId,
      author: USER_A.username,
      content: rejectContent,
    });

    await page.goto("/zh-cn/admin/supplements");
    await expect(
      page.getByRole("heading", { name: "补充审核" }),
    ).toBeVisible();

    const approveArticle = page
      .locator("article")
      .filter({ hasText: approveContent });
    await Promise.all([
      page.waitForURL(/updated=1/),
      approveArticle.getByRole("button", { name: "通过并公开" }).click(),
    ]);
    await expect(page.getByText(approveContent).first()).toBeVisible();
    await shot(page, "admin-supplement-approved");

    const rejectArticle = page
      .locator("article")
      .filter({ hasText: rejectContent });
    await Promise.all([
      page.waitForURL(/updated=1/),
      rejectArticle.getByRole("button", { name: "拒绝", exact: true }).click(),
    ]);
    await expect(page.getByText(rejectContent).first()).toBeVisible();
    await shot(page, "admin-supplement-rejected");

    const rows = await dbRows<{ content: string; status: string; reviewed_at: string | null }>(
      `select content, status, reviewed_at from supplements where content in ($1, $2)`,
      [approveContent, rejectContent],
    );
    const byContent = new Map(rows.map((row) => [row.content, row]));
    expect(byContent.get(approveContent)).toMatchObject({
      status: "visible",
    });
    expect(byContent.get(approveContent)?.reviewed_at).not.toBeNull();
    expect(byContent.get(rejectContent)).toMatchObject({ status: "hidden" });
    expect(byContent.get(rejectContent)?.reviewed_at).not.toBeNull();

    await page.goto(`/zh-cn/item/${itemId}`);
    await expect(page.getByText(approveContent)).toBeVisible();
    await expect(page.getByText(rejectContent)).toHaveCount(0);
    await shot(page, "admin-supplement-public");
  });

  test("条目评论可隐藏、恢复可见与软删除", async ({ page }) => {
    const suffix = uniqueSuffix();
    const itemId = await createItem({
      title: `E2E 评论处置条目 ${suffix}`,
      creator: USER_A.username,
      status: "published",
    });
    const hideContent = `E2E 待隐藏评论 ${suffix}`;
    const deleteContent = `E2E 待删除评论 ${suffix}`;
    await createComment({
      itemId,
      author: USER_A.username,
      content: hideContent,
    });
    await createComment({
      itemId,
      author: USER_A.username,
      content: deleteContent,
    });

    await page.goto("/zh-cn/admin/comments?status=visible");
    await expect(
      page.getByRole("heading", { name: "评论管理" }),
    ).toBeVisible();

    const hideArticle = page
      .locator("article")
      .filter({ hasText: hideContent });
    await Promise.all([
      page.waitForURL(/updated=1/),
      hideArticle.getByRole("button", { name: "隐藏", exact: true }).click(),
    ]);
    await expect(page.getByText("评论状态已更新。")).toBeVisible();
    await shot(page, "admin-comment-hidden");

    const hiddenArticle = page
      .locator("article")
      .filter({ hasText: hideContent });
    await Promise.all([
      page.waitForURL(/updated=1/),
      hiddenArticle.getByRole("button", { name: "恢复可见" }).click(),
    ]);

    const deleteArticle = page
      .locator("article")
      .filter({ hasText: deleteContent });
    await Promise.all([
      page.waitForURL(/updated=1/),
      deleteArticle
        .getByRole("button", { name: "删除（含图片）" })
        .click(),
    ]);
    await shot(page, "admin-comment-deleted");

    const rows = await dbRows<{ content: string; status: string }>(
      `select content, status from comments where content in ($1, $2)`,
      [hideContent, deleteContent],
    );
    const byContent = new Map(rows.map((row) => [row.content, row]));
    expect(byContent.get(hideContent)).toMatchObject({ status: "visible" });
    expect(byContent.get(deleteContent)).toMatchObject({ status: "deleted" });

    const [hiddenCount] = await dbRows<{ count: string }>(
      `select count(*)::text as count from comments
       where content = $1 and status = 'hidden'`,
      [hideContent],
    );
    expect(hiddenCount.count).toBe("0");
  });

  test("广场帖子可隐藏、恢复公开与删除", async ({ page }) => {
    const suffix = uniqueSuffix();
    const title = `E2E 帖子处置 ${suffix}`;
    const postId = await createPost({
      title,
      author: USER_A.username,
    });

    await page.goto("/zh-cn/admin/posts");
    await expect(
      page.getByRole("heading", { name: "广场帖子" }),
    ).toBeVisible();

    const row = () =>
      page.locator("li").filter({ hasText: title }).first();

    await Promise.all([
      page.waitForURL(/updated=hidden/),
      row().getByRole("button", { name: "隐藏", exact: true }).click(),
    ]);
    await expect(
      page.getByText("帖子状态已更新为「已隐藏」。"),
    ).toBeVisible();
    await shot(page, "admin-post-hidden");

    await Promise.all([
      page.waitForURL(/updated=visible/),
      row().getByRole("button", { name: "恢复公开" }).click(),
    ]);
    await Promise.all([
      page.waitForURL(/updated=deleted/),
      row().getByRole("button", { name: "删除", exact: true }).click(),
    ]);
    await shot(page, "admin-post-deleted");
    await Promise.all([
      page.waitForURL(/updated=visible/),
      row().getByRole("button", { name: "恢复公开" }).click(),
    ]);

    const [post] = await dbRows<{ status: string }>(
      `select status from posts where id = $1`,
      [postId],
    );
    expect(post.status).toBe("visible");
  });

  test("举报处置：隐藏、删除与驳回", async ({ page }) => {
    const suffix = uniqueSuffix();
    const hideTitle = `E2E 举报隐藏帖子 ${suffix}`;
    const deleteTitle = `E2E 举报删除帖子 ${suffix}`;
    const dismissTitle = `E2E 举报驳回帖子 ${suffix}`;
    const hidePostId = await createPost({
      title: hideTitle,
      author: USER_A.username,
    });
    const deletePostId = await createPost({
      title: deleteTitle,
      author: USER_A.username,
    });
    const dismissPostId = await createPost({
      title: dismissTitle,
      author: USER_A.username,
    });
    await createReport({
      reporter: USER_B.username,
      targetType: "post",
      targetId: hidePostId,
    });
    await createReport({
      reporter: USER_B.username,
      targetType: "post",
      targetId: deletePostId,
    });
    await createReport({
      reporter: USER_B.username,
      targetType: "post",
      targetId: dismissPostId,
    });

    await page.goto("/zh-cn/admin/reports");
    await expect(
      page.getByRole("heading", { name: "举报处置" }),
    ).toBeVisible();

    const reportRow = (text: string) =>
      page.locator("li").filter({ hasText: text }).first();

    await Promise.all([
      page.waitForURL(/updated=hide/),
      reportRow(hideTitle)
        .getByRole("button", { name: "隐藏内容" })
        .click(),
    ]);
    await expect(page.getByText("内容已隐藏")).toBeVisible();
    await shot(page, "admin-report-hidden");

    await Promise.all([
      page.waitForURL(/updated=delete/),
      reportRow(deleteTitle)
        .getByRole("button", { name: "删除内容" })
        .click(),
    ]);
    await expect(page.getByText("内容已删除")).toBeVisible();
    await shot(page, "admin-report-deleted");

    await Promise.all([
      page.waitForURL(/updated=dismissed/),
      reportRow(dismissTitle)
        .getByRole("button", { name: "驳回", exact: true })
        .click(),
    ]);
    await expect(page.getByText("举报已驳回")).toBeVisible();
    await shot(page, "admin-report-dismissed");

    const posts = await dbRows<{ id: string; status: string }>(
      `select id, status from posts where id in ($1, $2, $3)`,
      [hidePostId, deletePostId, dismissPostId],
    );
    const postStatus = new Map(posts.map((post) => [post.id, post.status]));
    expect(postStatus.get(hidePostId)).toBe("hidden");
    expect(postStatus.get(deletePostId)).toBe("deleted");
    expect(postStatus.get(dismissPostId)).toBe("visible");

    const reports = await dbRows<{ target_id: string; status: string }>(
      `select target_id, status from reports where target_id in ($1, $2, $3)`,
      [hidePostId, deletePostId, dismissPostId],
    );
    const reportStatus = new Map(
      reports.map((report) => [report.target_id, report.status]),
    );
    expect(reportStatus.get(hidePostId)).toBe("resolved");
    expect(reportStatus.get(deletePostId)).toBe("resolved");
    expect(reportStatus.get(dismissPostId)).toBe("dismissed");
  });

  test("举报用户可选择封禁作者", async ({ page }) => {
    const suffix = uniqueSuffix();
    const username = `e2e_ban_${suffix}`;
    await createUserFrom(USER_B.username, username);
    await createReport({
      reporter: USER_B.username,
      targetType: "user",
      targetId: (
        await dbRows<{ id: string }>(
          `select id from users where username = $1`,
          [username],
        )
      )[0].id,
      reason: "abuse",
      detail: "E2E 用户举报说明",
    });

    await page.goto("/zh-cn/admin/reports");
    const row = page.locator("li").filter({ hasText: username }).first();
    await expect(row).toBeVisible();
    await Promise.all([
      page.waitForURL(/updated=ban/),
      row.getByRole("button", { name: "封禁作者" }).click(),
    ]);
    await expect(page.getByText("用户已封禁")).toBeVisible();
    await shot(page, "admin-report-user-banned");

    expect(await userBannedAt(username)).not.toBeNull();
  });

  test("用户可封禁与解封，封禁后登录被拒绝", async ({ page, browser }) => {
    const suffix = uniqueSuffix();
    const username = `e2e_user_${suffix}`;
    await createUserFrom(USER_B.username, username);

    await page.goto("/zh-cn/admin/users");
    await expect(page.getByRole("heading", { name: "用户" })).toBeVisible();

    const userRow = () =>
      page.locator("table tbody tr").filter({ hasText: username }).first();

    await userRow()
      .getByLabel(`封禁 ${username} 的原因`)
      .fill("E2E 封禁原因");
    await Promise.all([
      page.waitForURL(/updated=ban/),
      userRow().getByRole("button", { name: "封禁", exact: true }).click(),
    ]);
    await expect(
      page.getByText("用户已封禁。", { exact: true }),
    ).toBeVisible();
    expect(await userBannedAt(username)).not.toBeNull();
    await shot(page, "admin-user-banned");

    const bannedContext = await browser.newContext({
      baseURL: BASE_URL,
      storageState: { cookies: [], origins: [] },
      extraHTTPHeaders: { "x-forwarded-for": forwardedIp },
    });
    const bannedPage = await bannedContext.newPage();
    await bannedPage.goto("/zh-cn/login");
    await bannedPage.getByLabel("用户名").fill(username);
    await bannedPage.getByLabel("密码").fill(TEST_PASSWORD);
    await Promise.all([
      bannedPage.waitForURL(/error=/),
      bannedPage.getByRole("button", { name: "登录", exact: true }).click(),
    ]);
    await expect(bannedPage.locator('p[role="alert"]')).toContainText(
      "该账号已被封禁，如有疑问请联系管理员",
    );
    await shot(bannedPage, "admin-user-banned-login");
    await bannedContext.close();

    await Promise.all([
      page.waitForURL(/updated=unban/),
      userRow().getByRole("button", { name: "解封" }).click(),
    ]);
    await expect(
      page.getByText("用户已解封。", { exact: true }),
    ).toBeVisible();
    expect(await userBannedAt(username)).toBeNull();
    await shot(page, "admin-user-unbanned");

    const restoredContext = await browser.newContext({
      baseURL: BASE_URL,
      storageState: { cookies: [], origins: [] },
      extraHTTPHeaders: { "x-forwarded-for": forwardedIp },
    });
    const restoredPage = await restoredContext.newPage();
    await restoredPage.goto("/zh-cn/login");
    await restoredPage.getByLabel("用户名").fill(username);
    await restoredPage.getByLabel("密码").fill(TEST_PASSWORD);
    await Promise.all([
      restoredPage.waitForURL(/\/zh-cn(\?|$)/),
      restoredPage.getByRole("button", { name: "登录", exact: true }).click(),
    ]);
    await expect(
      restoredPage.getByRole("button", { name: `账号菜单 · ${username}` }),
    ).toBeVisible();
    await restoredContext.close();
  });
});
