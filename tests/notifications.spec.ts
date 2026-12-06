import { expect, test } from "@playwright/test";
import {
  ADMIN_STATE,
  createItem,
  createPost,
  createReport,
  createSupplement,
  createUserFrom,
} from "./admin-support";
import {
  BASE_URL,
  USER_A,
  USER_B,
  dbExec,
  dbRows,
  openAs,
  shot,
  statePath,
  uniqueSuffix,
} from "./support";
import { TEST_PASSWORD } from "./test-users";

async function clearNotifications(username: string) {
  await dbExec(
    `delete from notifications
     where user_id = (select id from users where username = $1)
        or actor_id = (select id from users where username = $1)`,
    [username],
  );
}

async function userId(username: string) {
  const [row] = await dbRows<{ id: string }>(
    "select id from users where username = $1",
    [username],
  );
  return row.id;
}

async function notificationRows(
  username: string,
  targetId?: string,
) {
  const params: unknown[] = [username];
  const target = targetId ? "and n.target_id = $2" : "";
  if (targetId) params.push(targetId);
  return dbRows<{
    type: string;
    actor_id: string | null;
    target_type: string;
    target_id: string | null;
    params: Record<string, unknown>;
    read_at: string | null;
  }>(
    `select n.type, n.actor_id, n.target_type, n.target_id, n.params, n.read_at
     from notifications n
     join users u on u.id = n.user_id
     where u.username = $1 ${target}
     order by n.created_at desc`,
    params,
  );
}

test.describe("通知触发与收件箱", () => {
  test.use({ storageState: statePath(USER_A.username) });

  test("帖子评论通知三语渲染、点击跳转并标记已读", async ({ page, browser }) => {
    const suffix = uniqueSuffix();
    const title = `E2E 通知帖子 ${suffix}`;
    const postId = await createPost({
      title,
      author: USER_A.username,
      content: "E2E 通知测试帖子正文。",
    });
    await clearNotifications(USER_A.username);

    const { context: bobContext, page: bobPage } = await openAs(browser, USER_B);
    await bobPage.goto(`/zh-cn/plaza/${postId}`);
    const form = bobPage.locator(
      `form[action="/api/v1/posts/${postId}/comments"]`,
    );
    await form.locator('textarea[name="content"]').fill(`E2E 评论 ${suffix}`);
    await Promise.all([
      bobPage.waitForURL(/#comments/),
      form.getByRole("button", { name: "留下回应" }).click(),
    ]);
    await bobContext.close();

    await page.goto("/zh-cn/me/inbox");
    await expect(
      page.getByText(`${USER_B.username} 评论了你的广场帖子「${title}」`),
    ).toBeVisible();
    await shot(page, "notifications-post-comment-zh-cn");

    await page.goto("/en/me/inbox");
    await expect(
      page.getByText(
        `${USER_B.username} commented on your plaza post “${title}”`,
      ),
    ).toBeVisible();
    await shot(page, "notifications-post-comment-en");

    await page.goto("/zh-tw/me/inbox");
    const text = `${USER_B.username} 留言在你的廣場貼文「${title}」`;
    await expect(page.getByText(text)).toBeVisible();
    await shot(page, "notifications-post-comment-zh-tw");

    await Promise.all([
      page.waitForURL(new RegExp(`/zh-tw/plaza/${postId}`)),
      page.getByRole("button", { name: text }).click(),
    ]);

    const rows = await notificationRows(USER_A.username, postId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ type: "post_comment" });
    expect(rows[0].read_at).not.toBeNull();
  });

  test("条目评论与补充会通知条目投稿人", async ({ page, browser }) => {
    const suffix = uniqueSuffix();
    const title = `E2E 通知条目 ${suffix}`;
    const itemId = await createItem({
      title,
      creator: USER_A.username,
      status: "published",
    });
    await clearNotifications(USER_A.username);

    const { context: bobContext, page: bobPage } = await openAs(browser, USER_B);
    await bobPage.goto(`/zh-cn/item/${itemId}`);
    const commentForm = bobPage.locator(
      `form[action="/api/v1/items/${itemId}/comments"]`,
    );
    await commentForm
      .locator('textarea[name="content"]')
      .fill(`E2E 条目评论 ${suffix}`);
    await Promise.all([
      bobPage.waitForURL(/#comments/),
      commentForm.getByRole("button", { name: "发表评论" }).click(),
    ]);

    const supplementForm = bobPage.locator(
      `form[action="/api/v1/items/${itemId}/supplements"]`,
    );
    await supplementForm
      .locator('textarea[name="content"]')
      .fill(`E2E 条目补充 ${suffix}`);
    await Promise.all([
      bobPage.waitForURL(/#supplements/),
      supplementForm.getByRole("button", { name: "提交补充" }).click(),
    ]);
    await bobContext.close();

    await page.goto("/zh-cn/me/inbox");
    await expect(
      page.getByText(
        `${USER_B.username} 评论了你投稿的条目「${title}」`,
      ),
    ).toBeVisible();
    await expect(
      page.getByText(
        `${USER_B.username} 在你投稿的条目「${title}」下提交了补充`,
      ),
    ).toBeVisible();
    await shot(page, "notifications-item-comment-supplement");

    const rows = await notificationRows(USER_A.username, itemId);
    expect(rows.map((row) => row.type).sort()).toEqual([
      "item_comment",
      "item_supplement",
    ]);
  });

  test("点赞收藏按人合并，自己行为不通知，取消不产生通知", async ({
    page,
    browser,
  }) => {
    const suffix = uniqueSuffix();
    const title = `E2E 通知点赞 ${suffix}`;
    const postId = await createPost({
      title,
      author: USER_A.username,
    });
    await clearNotifications(USER_A.username);

    // 自己点赞、收藏自己的帖子：不产生通知。
    await page.request.post(`/api/v1/posts/${postId}/like`, {
      data: { action: "add" },
    });
    await page.request.post(`/api/v1/posts/${postId}/favorite`, {
      data: { action: "add" },
    });
    expect(await notificationRows(USER_A.username, postId)).toHaveLength(0);

    const { context: bobContext, page: bobPage } = await openAs(browser, USER_B);
    await bobPage.request.post(`/api/v1/posts/${postId}/like`, {
      data: { action: "add" },
    });
    await bobPage.request.post(`/api/v1/posts/${postId}/favorite`, {
      data: { action: "add" },
    });
    let rows = await notificationRows(USER_A.username, postId);
    expect(rows.map((row) => row.type).sort()).toEqual([
      "post_favorite",
      "post_like",
    ]);
    for (const row of rows) {
      expect(Number(row.params.count)).toBe(1);
    }

    const adminContext = await browser.newContext({
      baseURL: BASE_URL,
      storageState: ADMIN_STATE,
    });
    await adminContext.request.post(`/api/v1/posts/${postId}/like`, {
      data: { action: "add" },
    });
    rows = await notificationRows(USER_A.username, postId);
    const likeRow = rows.find((row) => row.type === "post_like");
    expect(likeRow?.params.count).toBe(2);

    // 取消点赞、取消收藏都不产生新通知。
    await bobPage.request.post(`/api/v1/posts/${postId}/like`, {
      data: { action: "remove" },
    });
    await bobPage.request.post(`/api/v1/posts/${postId}/favorite`, {
      data: { action: "remove" },
    });
    rows = await notificationRows(USER_A.username, postId);
    expect(rows).toHaveLength(2);

    // 同一人取消后再次操作，不重复累计人数。
    await bobPage.request.post(`/api/v1/posts/${postId}/like`, {
      data: { action: "add" },
    });
    rows = await notificationRows(USER_A.username, postId);
    expect(rows.find((row) => row.type === "post_like")?.params.count).toBe(2);
    await adminContext.close();
    await bobContext.close();

    await page.goto("/zh-cn/me/inbox");
    await expect(page.getByText(/等 2 人.*点了「我也记得」/)).toBeVisible();
    await shot(page, "notifications-like-merged");
  });

  test("全部通知类型按收件人语言三语渲染", async ({ page }) => {
    const suffix = uniqueSuffix();
    const postTitle = `E2E 三语帖子 ${suffix}`;
    const itemTitle = `E2E 三语条目 ${suffix}`;
    const itemTitleEn = `E2E multilingual entry ${suffix}`;
    const itemTitleZhTw = `E2E 三語條目 ${suffix}`;
    const postId = await createPost({ title: postTitle, author: USER_A.username });
    const itemId = await createItem({
      title: itemTitle,
      creator: USER_A.username,
      status: "published",
    });
    await dbExec(
      "update items set title_en = $2, title_zh_tw = $3 where id = $1",
      [itemId, itemTitleEn, itemTitleZhTw],
    );
    await clearNotifications(USER_A.username);

    const aliceId = await userId(USER_A.username);
    const bobId = await userId(USER_B.username);
    const types: {
      type: string;
      actorId: string | null;
      targetType: string;
      targetId: string | null;
      params: Record<string, unknown>;
    }[] = [
      {
        type: "post_comment",
        actorId: bobId,
        targetType: "post",
        targetId: postId,
        params: { count: 1 },
      },
      {
        type: "item_comment",
        actorId: bobId,
        targetType: "item",
        targetId: itemId,
        params: { count: 1 },
      },
      {
        type: "item_supplement",
        actorId: bobId,
        targetType: "item",
        targetId: itemId,
        params: { count: 1 },
      },
      {
        type: "post_like",
        actorId: bobId,
        targetType: "post",
        targetId: postId,
        params: { count: 1 },
      },
      {
        type: "post_favorite",
        actorId: bobId,
        targetType: "post",
        targetId: postId,
        params: { count: 1 },
      },
      {
        type: "item_approved",
        actorId: null,
        targetType: "item",
        targetId: itemId,
        params: {},
      },
      {
        type: "item_rejected",
        actorId: null,
        targetType: "item",
        targetId: itemId,
        params: {},
      },
      {
        type: "supplement_approved",
        actorId: null,
        targetType: "item",
        targetId: itemId,
        params: {},
      },
      {
        type: "supplement_rejected",
        actorId: null,
        targetType: "item",
        targetId: itemId,
        params: {},
      },
      {
        type: "report_resolved",
        actorId: null,
        targetType: "report",
        targetId: null,
        params: { action: "hide", path: `/plaza/${postId}` },
      },
      {
        type: "report_dismissed",
        actorId: null,
        targetType: "report",
        targetId: null,
        params: { action: "dismiss", path: `/plaza/${postId}` },
      },
      {
        type: "account_banned",
        actorId: null,
        targetType: "account",
        targetId: aliceId,
        params: {},
      },
      {
        type: "account_unbanned",
        actorId: null,
        targetType: "account",
        targetId: aliceId,
        params: {},
      },
    ];

    for (const row of types) {
      await dbExec(
        `insert into notifications
           (user_id, type, actor_id, target_type, target_id, params)
         values ($1, $2::notification_type, $3, $4, $5, $6::jsonb)`,
        [
          aliceId,
          row.type,
          row.actorId,
          row.targetType,
          row.targetId,
          JSON.stringify({ ...row.params, actorIds: row.actorId ? [row.actorId] : [] }),
        ],
      );
    }

    const expected: Record<string, string[]> = {
      "zh-cn": [
        `${USER_B.username} 评论了你的广场帖子「${postTitle}」`,
        `${USER_B.username} 评论了你投稿的条目「${itemTitle}」`,
        `${USER_B.username} 在你投稿的条目「${itemTitle}」下提交了补充`,
        `${USER_B.username} 给你的广场帖子「${postTitle}」点了「我也记得」`,
        `${USER_B.username} 把你的广场帖子「${postTitle}」收进了旧藏`,
        `你投稿的条目「${itemTitle}」已通过审核，现已公开`,
        `你投稿的条目「${itemTitle}」被驳回，暂未公开`,
        `你为条目「${itemTitle}」提交的补充已通过审核，已公开展示`,
        `你为条目「${itemTitle}」提交的补充被驳回，不会公开展示`,
        "你提交的举报已有处理结果：内容已隐藏",
        "你提交的举报经核查后未通过，已驳回",
        "你的账号已被封禁，如有疑问请联系管理员",
        "你的账号已解封，可以正常登录了",
      ],
      "zh-tw": [
        `${USER_B.username} 留言在你的廣場貼文「${postTitle}」`,
        `${USER_B.username} 留言在你投稿的條目「${itemTitleZhTw}」`,
        `${USER_B.username} 在你投稿的條目「${itemTitleZhTw}」下提交了補充`,
        `${USER_B.username} 給你的廣場貼文「${postTitle}」點了「我也記得」`,
        `${USER_B.username} 把你的廣場貼文「${postTitle}」收進了舊藏`,
        `你投稿的條目「${itemTitleZhTw}」已通過審核，現已公開`,
        `你投稿的條目「${itemTitleZhTw}」被駁回，暫未公開`,
        `你為條目「${itemTitleZhTw}」提交的補充已通過審核，已公開展示`,
        `你為條目「${itemTitleZhTw}」提交的補充被駁回，不會公開展示`,
        "你提交的檢舉已有處理結果：內容已隱藏",
        "你提交的檢舉經核查後未通過，已駁回",
        "你的帳號已被封禁，如有疑問請聯絡管理員",
        "你的帳號已解封，可以正常登入了",
      ],
      en: [
        `${USER_B.username} commented on your plaza post “${postTitle}”`,
        `${USER_B.username} commented on the entry you submitted “${itemTitleEn}”`,
        `${USER_B.username} added a supplement to the entry you submitted “${itemTitleEn}”`,
        `${USER_B.username} marked your plaza post “${postTitle}” as “I remember it”`,
        `${USER_B.username} saved your plaza post “${postTitle}”`,
        `Your submission “${itemTitleEn}” was approved and is now public`,
        `Your submission “${itemTitleEn}” was rejected and remains private`,
        `Your supplement for the entry “${itemTitleEn}” was approved and is now public`,
        `Your supplement for the entry “${itemTitleEn}” was rejected and will stay hidden`,
        "Your report has been handled: Content hidden",
        "Your report was reviewed and dismissed",
        "Your account has been banned. Contact an admin if you have questions.",
        "Your account has been restored. You can log in again.",
      ],
    };

    for (const locale of ["zh-cn", "zh-tw", "en"] as const) {
      await page.goto(`/${locale}/me/inbox`);
      await expect(
        page.locator("#inbox-section ul > li"),
      ).toHaveCount(types.length);
      for (const text of expected[locale]) {
        await expect(page.getByText(text, { exact: true })).toBeVisible();
      }
      await shot(page, `notifications-all-types-${locale}`);
    }
  });
});

test.describe("后台审核触发的通知", () => {
  test.use({ storageState: ADMIN_STATE });

  test("投稿与补充审核通过/驳回归档到通知", async ({ page }) => {
    const suffix = uniqueSuffix();
    await clearNotifications(USER_A.username);
    const approveTitle = `E2E 通知审核通过 ${suffix}`;
    const rejectTitle = `E2E 通知审核驳回 ${suffix}`;
    const approveId = await createItem({
      title: approveTitle,
      creator: USER_A.username,
      status: "pending",
    });
    const rejectId = await createItem({
      title: rejectTitle,
      creator: USER_A.username,
      status: "pending",
    });

    await page.goto("/zh-cn/admin/items?status=pending");
    const approveRow = page
      .locator("table tbody tr")
      .filter({ hasText: approveTitle });
    await Promise.all([
      page.waitForURL(/updated=online/),
      approveRow.getByRole("button", { name: "通过", exact: true }).click(),
    ]);
    const rejectRow = page
      .locator("table tbody tr")
      .filter({ hasText: rejectTitle });
    await Promise.all([
      page.waitForURL(/updated=offline/),
      rejectRow.getByRole("button", { name: "驳回", exact: true }).click(),
    ]);

    const itemId = await createItem({
      title: `E2E 通知补充条目 ${suffix}`,
      creator: USER_A.username,
      status: "published",
    });
    const approveContent = `E2E 通知补充通过 ${suffix}`;
    const rejectContent = `E2E 通知补充驳回 ${suffix}`;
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
    const approveArticle = page
      .locator("article")
      .filter({ hasText: approveContent });
    await Promise.all([
      page.waitForURL(/updated=1/),
      approveArticle.getByRole("button", { name: "通过并公开" }).click(),
    ]);
    const rejectArticle = page
      .locator("article")
      .filter({ hasText: rejectContent });
    await Promise.all([
      page.waitForURL(/updated=1/),
      rejectArticle.getByRole("button", { name: "拒绝", exact: true }).click(),
    ]);

    const rows = await dbRows<{ type: string; target_id: string }>(
      `select type, target_id from notifications n
       join users u on u.id = n.user_id
       where u.username = $1`,
      [USER_A.username],
    );
    const types = rows.map((row) => row.type).sort();
    expect(types).toEqual([
      "item_approved",
      "item_rejected",
      "supplement_approved",
      "supplement_rejected",
    ]);
    expect(rows.some((row) => row.target_id === approveId)).toBe(true);
    expect(rows.some((row) => row.target_id === rejectId)).toBe(true);
    await shot(page, "admin-notifications-review");
  });

  test("举报处理结果通知举报人", async ({ page, browser }) => {
    const suffix = uniqueSuffix();
    await clearNotifications(USER_B.username);
    const hideTitle = `E2E 通知举报隐藏 ${suffix}`;
    const dismissTitle = `E2E 通知举报驳回 ${suffix}`;
    const hidePostId = await createPost({
      title: hideTitle,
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
      targetId: dismissPostId,
    });

    await page.goto("/zh-cn/admin/reports");
    const row = (text: string) =>
      page.locator("li").filter({ hasText: text }).first();
    await Promise.all([
      page.waitForURL(/updated=hide/),
      row(hideTitle).getByRole("button", { name: "隐藏内容" }).click(),
    ]);
    await Promise.all([
      page.waitForURL(/updated=dismissed/),
      row(dismissTitle).getByRole("button", { name: "驳回", exact: true }).click(),
    ]);

    const rows = await dbRows<{ type: string; params: Record<string, unknown> }>(
      `select type, params from notifications n
       join users u on u.id = n.user_id
       where u.username = $1`,
      [USER_B.username],
    );
    const byType = new Map(rows.map((entry) => [entry.type, entry]));
    expect(byType.get("report_resolved")?.params).toMatchObject({
      action: "hide",
      path: `/plaza/${hidePostId}`,
    });
    expect(byType.get("report_dismissed")).toBeTruthy();

    const { context: bobContext, page: bobPage } = await openAs(browser, USER_B);
    await bobPage.goto("/zh-cn/me/inbox");
    await expect(
      bobPage.getByText("你提交的举报已有处理结果：内容已隐藏"),
    ).toBeVisible();
    await expect(
      bobPage.getByText("你提交的举报经核查后未通过，已驳回"),
    ).toBeVisible();
    await shot(bobPage, "notifications-report-result");
    await bobContext.close();
  });

  test("账号封禁与解封通知可在解封后查看", async ({ page, browser }) => {
    const suffix = uniqueSuffix();
    const username = `e2e_notify_${suffix}`;
    await createUserFrom(USER_B.username, username);

    await page.goto("/zh-cn/admin/users");
    const userRow = () =>
      page.locator("table tbody tr").filter({ hasText: username }).first();

    await userRow().getByLabel(`封禁 ${username} 的原因`).fill("E2E 通知封禁");
    await Promise.all([
      page.waitForURL(/updated=ban/),
      userRow().getByRole("button", { name: "封禁", exact: true }).click(),
    ]);
    await Promise.all([
      page.waitForURL(/updated=unban/),
      userRow().getByRole("button", { name: "解封" }).click(),
    ]);

    const rows = await dbRows<{ type: string }>(
      `select type from notifications n
       join users u on u.id = n.user_id
       where u.username = $1 order by n.created_at`,
      [username],
    );
    expect(rows.map((row) => row.type)).toEqual([
      "account_banned",
      "account_unbanned",
    ]);

    const context = await browser.newContext({
      baseURL: BASE_URL,
      storageState: { cookies: [], origins: [] },
    });
    const userPage = await context.newPage();
    await userPage.goto("/zh-cn/login");
    await userPage.getByLabel("用户名").fill(username);
    await userPage.getByLabel("密码").fill(TEST_PASSWORD);
    await Promise.all([
      userPage.waitForURL(/\/zh-cn(\?|$)/),
      userPage.getByRole("button", { name: "登录", exact: true }).click(),
    ]);
    await userPage.goto("/zh-cn/me/inbox");
    await expect(
      userPage.getByText("你的账号已被封禁，如有疑问请联系管理员"),
    ).toBeVisible();
    await expect(
      userPage.getByText("你的账号已解封，可以正常登录了"),
    ).toBeVisible();
    await shot(userPage, "notifications-account-ban-unban");
    await context.close();
  });

  test("收件箱全部通知已读与单条已读", async ({ browser }) => {
    const suffix = uniqueSuffix();
    await clearNotifications(USER_A.username);
    const postTitle = `E2E 通知已读 ${suffix}`;
    const postId = await createPost({ title: postTitle, author: USER_A.username });
    const aliceId = await userId(USER_A.username);
    const bobId = await userId(USER_B.username);
    for (const type of ["post_comment", "post_like"]) {
      await dbExec(
        `insert into notifications (user_id, type, actor_id, target_type, target_id, params)
         values ($1, $2::notification_type, $3, 'post', $4, $5::jsonb)`,
        [aliceId, type, bobId, postId, JSON.stringify({ count: 1, actorIds: [bobId] })],
      );
    }

    const { context: aliceContext, page: alicePage } = await openAs(
      browser,
      USER_A,
    );
    await alicePage.goto("/zh-cn/me/inbox");
    await expect(alicePage.getByText("未读 2 条 · 共 2 条")).toBeVisible();
    await Promise.all([
      alicePage.waitForURL(/inbox=allread/),
      alicePage.getByRole("button", { name: "全部标为已读" }).click(),
    ]);
    await expect(
      alicePage.getByText("全部通知已标记为已读。"),
    ).toBeVisible();
    await expect(alicePage.getByText("未读 0 条 · 共 2 条")).toBeVisible();
    const rows = await dbRows<{ read_at: string | null }>(
      `select read_at from notifications n
       join users u on u.id = n.user_id
       where u.username = $1`,
      [USER_A.username],
    );
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row.read_at).not.toBeNull();
    }
    await shot(alicePage, "notifications-all-read");
    await aliceContext.close();
  });
});
