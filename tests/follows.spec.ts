import { expect, test, type APIRequestContext } from "@playwright/test";
import { ADMIN_STATE, createItem, createSupplement } from "./admin-support";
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

async function clearFollows(username: string) {
  await dbExec(
    `delete from follows
     where user_id = (select id from users where username = $1)`,
    [username],
  );
}

async function clearNotifications(username: string) {
  await dbExec(
    `delete from notifications
     where user_id = (select id from users where username = $1)
        or actor_id = (select id from users where username = $1)`,
    [username],
  );
}

async function followRows(username: string) {
  return dbRows<{ target_type: string; target_key: string }>(
    `select f.target_type, f.target_key
     from follows f
     join users u on u.id = f.user_id
     where u.username = $1
     order by f.target_type, f.target_key`,
    [username],
  );
}

async function notificationRows(username: string, targetId?: string) {
  const params: unknown[] = [username];
  const target = targetId ? "and n.target_id = $2" : "";
  if (targetId) params.push(targetId);
  return dbRows<{
    type: string;
    target_type: string;
    target_id: string | null;
    params: Record<string, unknown>;
  }>(
    `select n.type, n.target_type, n.target_id, n.params
     from notifications n
     join users u on u.id = n.user_id
     where u.username = $1 ${target}
     order by n.created_at desc`,
    params,
  );
}

async function follow(
  request: APIRequestContext,
  targetType: string,
  targetKey: string,
) {
  await request.post("/api/v1/follows", {
    data: { targetType, targetKey, action: "add" },
  });
}

test.describe("追更按钮与未登录回跳", () => {
  test.use({ storageState: statePath(USER_A.username) });

  test("条目、分类、年代可关注与取消关注", async ({ page }) => {
    const suffix = uniqueSuffix();
    const title = `E2E 追更按钮 ${suffix}`;
    const itemId = await createItem({
      title,
      creator: USER_A.username,
      status: "published",
      category: "eat",
      yearStart: 1980,
      yearEnd: 1985,
    });
    await clearFollows(USER_A.username);

    await page.goto(`/zh-cn/item/${itemId}`);
    await page.getByRole("button", { name: "追更", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "已追更", exact: true }),
    ).toBeVisible();
    expect(await followRows(USER_A.username)).toEqual([
      { target_type: "item", target_key: itemId },
    ]);

    await page.getByRole("button", { name: "已追更", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "追更", exact: true }),
    ).toBeVisible();
    expect(await followRows(USER_A.username)).toHaveLength(0);

    await page.goto("/zh-cn/category/eat");
    await page
      .getByRole("button", { name: "追更「吃的」", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "已追更「吃的」", exact: true }),
    ).toBeVisible();

    await page.goto("/zh-cn/category/eat?decade=1980");
    await page
      .getByRole("button", { name: "追更 1980s", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "已追更 1980s", exact: true }),
    ).toBeVisible();

    expect(await followRows(USER_A.username)).toEqual([
      { target_type: "category", target_key: "eat" },
      { target_type: "decade", target_key: "1980" },
    ]);
    await shot(page, "follow-category-decade");

    await page
      .getByRole("button", { name: "已追更「吃的」", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "追更「吃的」", exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "已追更 1980s", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "追更 1980s", exact: true }),
    ).toBeVisible();
    expect(await followRows(USER_A.username)).toHaveLength(0);
  });

  test("未登录点追更引导登录并回跳当前页，个人中心引导登录", async ({
    browser,
  }) => {
    const suffix = uniqueSuffix();
    const itemId = await createItem({
      title: `E2E 追更登录 ${suffix}`,
      creator: USER_A.username,
      status: "published",
    });

    const context = await browser.newContext({
      baseURL: BASE_URL,
      storageState: { cookies: [], origins: [] },
    });
    const guest = await context.newPage();

    await guest.goto("/zh-cn/me/follows");
    await expect(
      guest.getByRole("heading", { name: "先登录，再打开你的档案袋" }),
    ).toBeVisible();
    await expect(guest.getByRole("link", { name: "去登录" })).toBeVisible();

    await guest.goto(`/zh-cn/item/${itemId}`);
    const loginLink = guest.getByRole("link", { name: "登录后追更" });
    await expect(loginLink).toBeVisible();
    const href = await loginLink.getAttribute("href");
    expect(href).toContain("/zh-cn/login?next=");
    expect(href).toContain(encodeURIComponent(`/zh-cn/item/${itemId}`));

    await loginLink.click();
    await guest.waitForURL(/\/zh-cn\/login/);
    await guest.getByLabel("用户名").fill(USER_A.username);
    await guest.getByLabel("密码").fill(TEST_PASSWORD);
    await Promise.all([
      guest.waitForURL(new RegExp(`/zh-cn/item/${itemId}`)),
      guest.getByRole("button", { name: "登录", exact: true }).click(),
    ]);
    await expect(
      guest.getByRole("button", { name: "追更", exact: true }),
    ).toBeVisible();
    await context.close();
  });
});

test.describe("追更通知触发", () => {
  test.use({ storageState: statePath(USER_A.username) });

  test("关注条目后新增补充通知，自己的补充不通知自己，三语渲染", async ({
    page,
    browser,
  }) => {
    const suffix = uniqueSuffix();
    const title = `E2E 追更补充 ${suffix}`;
    const titleEn = `E2E followed supplement ${suffix}`;
    const titleZhTw = `E2E 追更補充 ${suffix}`;
    const itemId = await createItem({
      title,
      creator: USER_A.username,
      status: "published",
    });
    await dbExec(
      "update items set title_en = $2, title_zh_tw = $3 where id = $1",
      [itemId, titleEn, titleZhTw],
    );
    await clearFollows(USER_B.username);
    await clearFollows(USER_A.username);

    const { context: bobContext, page: bobPage } = await openAs(browser, USER_B);
    await follow(bobPage.request, "item", itemId);
    await follow(page.request, "item", itemId);
    await clearNotifications(USER_B.username);
    await clearNotifications(USER_A.username);

    const supplementContent = `E2E 追更补充正文 ${suffix}`;
    const response = await page.request.post(
      `/api/v1/items/${itemId}/supplements`,
      { multipart: { content: supplementContent } },
    );
    expect(response.ok()).toBeTruthy();

    // 待审阶段不应产生追更通知。
    expect(await notificationRows(USER_B.username, itemId)).toHaveLength(0);

    const adminContext = await browser.newContext({
      baseURL: BASE_URL,
      storageState: ADMIN_STATE,
    });
    const adminPage = await adminContext.newPage();
    await adminPage.goto("/zh-cn/admin/supplements");
    const supplementArticle = adminPage
      .locator("article")
      .filter({ hasText: supplementContent });
    await Promise.all([
      adminPage.waitForURL(/updated=1/),
      supplementArticle
        .getByRole("button", { name: "通过并公开" })
        .click(),
    ]);
    await adminContext.close();

    const bobRows = await notificationRows(USER_B.username, itemId);
    expect(bobRows.map((row) => row.type)).toEqual(["follow_item_supplement"]);
    expect(bobRows[0].target_type).toBe("item");
    expect(bobRows[0].params.supplementId).toBeTruthy();
    expect(
      (await notificationRows(USER_A.username, itemId)).filter(
        (row) => row.type === "follow_item_supplement",
      ),
    ).toHaveLength(0);

    await bobPage.goto("/zh-cn/me/inbox");
    await expect(
      bobPage.getByText(`你追的条目「${title}」有新的补充`),
    ).toBeVisible();
    await shot(bobPage, "follow-item-supplement-zh-cn");

    await bobPage.goto("/en/me/inbox");
    await expect(
      bobPage.getByText(
        `There is a new supplement on the entry you follow “${titleEn}”`,
      ),
    ).toBeVisible();
    await shot(bobPage, "follow-item-supplement-en");

    await bobPage.goto("/zh-tw/me/inbox");
    await expect(
      bobPage.getByText(`你追的條目「${titleZhTw}」有新的補充`),
    ).toBeVisible();
    await shot(bobPage, "follow-item-supplement-zh-tw");
    await bobContext.close();
  });

  test("补充待审不发、通过才发、驳回不发", async ({ page, browser }) => {
    const suffix = uniqueSuffix();
    const itemId = await createItem({
      title: `E2E 追更补充审核 ${suffix}`,
      creator: USER_A.username,
      status: "published",
    });
    const rejectedContent = `E2E 追更驳回补充 ${suffix}`;
    const approvedContent = `E2E 追更通过补充 ${suffix}`;

    const { context: bobContext, page: bobPage } = await openAs(browser, USER_B);
    await clearFollows(USER_B.username);
    await follow(bobPage.request, "item", itemId);
    await clearNotifications(USER_B.username);

    let response = await page.request.post(
      `/api/v1/items/${itemId}/supplements`,
      { multipart: { content: rejectedContent } },
    );
    expect(response.ok()).toBeTruthy();
    expect(await notificationRows(USER_B.username, itemId)).toHaveLength(0);

    const adminContext = await browser.newContext({
      baseURL: BASE_URL,
      storageState: ADMIN_STATE,
    });
    const adminPage = await adminContext.newPage();

    await adminPage.goto("/zh-cn/admin/supplements");
    await Promise.all([
      adminPage.waitForURL(/updated=1/),
      adminPage
        .locator("article")
        .filter({ hasText: rejectedContent })
        .getByRole("button", { name: "拒绝", exact: true })
        .click(),
    ]);
    expect(await notificationRows(USER_B.username, itemId)).toHaveLength(0);

    response = await page.request.post(
      `/api/v1/items/${itemId}/supplements`,
      { multipart: { content: approvedContent } },
    );
    expect(response.ok()).toBeTruthy();
    expect(await notificationRows(USER_B.username, itemId)).toHaveLength(0);

    await adminPage.goto("/zh-cn/admin/supplements");
    await Promise.all([
      adminPage.waitForURL(/updated=1/),
      adminPage
        .locator("article")
        .filter({ hasText: approvedContent })
        .getByRole("button", { name: "通过并公开" })
        .click(),
    ]);

    const [approvedSupplement] = await dbRows<{ id: string }>(
      "select id from supplements where content = $1",
      [approvedContent],
    );
    const rows = await notificationRows(USER_B.username, itemId);
    expect(rows.map((row) => row.type)).toEqual(["follow_item_supplement"]);
    expect(rows[0].params.supplementId).toBe(approvedSupplement.id);

    // 旧版本在提交时已写过通知：审核通过时不应再写一条重复通知。
    await clearNotifications(USER_B.username);
    const legacyContent = `E2E 追更旧通知补充 ${suffix}`;
    await createSupplement({
      itemId,
      author: USER_A.username,
      content: legacyContent,
    });
    await dbExec(
      "update supplements set created_at = now() - interval '2 days' where content = $1",
      [legacyContent],
    );
    await dbExec(
      `insert into notifications
         (user_id, type, actor_id, target_type, target_id, params, created_at)
       select u.id, 'follow_item_supplement',
              (select id from users where username = $2),
              'item', $1::uuid, jsonb_build_object('itemId', $1::uuid),
              now() - interval '1 day'
       from users u where u.username = $3`,
      [itemId, USER_A.username, USER_B.username],
    );

    await adminPage.goto("/zh-cn/admin/supplements");
    await Promise.all([
      adminPage.waitForURL(/updated=1/),
      adminPage
        .locator("article")
        .filter({ hasText: legacyContent })
        .getByRole("button", { name: "通过并公开" })
        .click(),
    ]);
    expect(await notificationRows(USER_B.username, itemId)).toHaveLength(1);

    await adminContext.close();
    await bobContext.close();
  });

  test("关注分类与年代后新条目上架通知，同一对象每天限一条，三语渲染", async ({
    browser,
  }) => {
    const suffix = uniqueSuffix();
    const firstTitle = `E2E 追更上新一 ${suffix}`;
    const firstTitleEn = `E2E followed new entry one ${suffix}`;
    const firstTitleZhTw = `E2E 追更上新一 ${suffix}`;
    const secondTitle = `E2E 追更上新二 ${suffix}`;
    const firstId = await createItem({
      title: firstTitle,
      creator: USER_A.username,
      status: "pending",
      category: "eat",
      yearStart: 1980,
      yearEnd: 1985,
    });
    await createItem({
      title: secondTitle,
      creator: USER_A.username,
      status: "pending",
      category: "eat",
      yearStart: 1982,
      yearEnd: 1989,
    });
    await dbExec(
      "update items set title_en = $2, title_zh_tw = $3 where id = $1",
      [firstId, firstTitleEn, firstTitleZhTw],
    );
    await clearFollows(USER_B.username);
    await clearNotifications(USER_B.username);

    const { context: bobContext, page: bobPage } = await openAs(browser, USER_B);
    await follow(bobPage.request, "category", "eat");
    await follow(bobPage.request, "decade", "1980");
    await clearNotifications(USER_B.username);

    const adminContext = await browser.newContext({
      baseURL: BASE_URL,
      storageState: ADMIN_STATE,
    });
    const adminPage = await adminContext.newPage();
    await adminPage.goto("/zh-cn/admin/items?status=pending");
    for (const title of [firstTitle, secondTitle]) {
      const row = adminPage
        .locator("table tbody tr")
        .filter({ hasText: title });
      await Promise.all([
        adminPage.waitForURL(/updated=online/),
        row.getByRole("button", { name: "通过", exact: true }).click(),
      ]);
    }
    await adminContext.close();

    const rows = await notificationRows(USER_B.username);
    expect(rows.map((row) => row.type).sort()).toEqual([
      "follow_category_item",
      "follow_decade_item",
    ]);
    expect(rows.map((row) => row.target_id)).toEqual([firstId, firstId]);

    await bobPage.goto("/zh-cn/me/inbox");
    await expect(
      bobPage.getByText(`你追的分类「吃的」新增了条目「${firstTitle}」`),
    ).toBeVisible();
    await expect(
      bobPage.getByText(`你追的年代「1980s」新增了条目「${firstTitle}」`),
    ).toBeVisible();
    await shot(bobPage, "follow-scope-new-item-zh-cn");

    await bobPage.goto("/en/me/inbox");
    await expect(
      bobPage.getByText(
        `A new entry “${firstTitleEn}” was added to the Snacks category you follow`,
      ),
    ).toBeVisible();
    await expect(
      bobPage.getByText(
        `A new entry “${firstTitleEn}” was added to the 1980s decade you follow`,
      ),
    ).toBeVisible();
    await shot(bobPage, "follow-scope-new-item-en");

    await bobPage.goto("/zh-tw/me/inbox");
    await expect(
      bobPage.getByText(`你追的分類「吃的」新增了條目「${firstTitleZhTw}」`),
    ).toBeVisible();
    await expect(
      bobPage.getByText(`你追的年代「1980s」新增了條目「${firstTitleZhTw}」`),
    ).toBeVisible();
    await shot(bobPage, "follow-scope-new-item-zh-tw");
    await bobContext.close();
  });
});

test.describe("我追的页面", () => {
  test.use({ storageState: statePath(USER_A.username) });

  test("列出关注对象、类型、关注时间并可取消关注", async ({ page }) => {
    const suffix = uniqueSuffix();
    const title = `E2E 我追的 ${suffix}`;
    const itemId = await createItem({
      title,
      creator: USER_A.username,
      status: "published",
      category: "play",
      yearStart: 1988,
      yearEnd: 1992,
    });
    await clearFollows(USER_A.username);

    await follow(page.request, "item", itemId);
    await follow(page.request, "category", "eat");
    await follow(page.request, "decade", "1980");

    await page.goto("/zh-cn/me/follows");
    const section = page.locator("#my-follows");
    await expect(
      section.getByRole("heading", { name: "我追的" }),
    ).toBeVisible();
    const rows = section.locator("li");
    await expect(rows).toHaveCount(3);
    await expect(section.getByText(title, { exact: true })).toBeVisible();
    await expect(section.getByText("吃的", { exact: true })).toBeVisible();
    await expect(section.getByText("1980s", { exact: true })).toBeVisible();
    await expect(section.getByText("条目", { exact: true })).toBeVisible();
    await expect(section.getByText("分类", { exact: true })).toBeVisible();
    await expect(section.getByText("年代", { exact: true })).toBeVisible();
    await expect(section.getByText(/关注于/).first()).toBeVisible();
    await shot(page, "me-follows");

    const categoryRow = page.locator("#my-follows li").filter({
      hasText: "吃的",
    });
    await categoryRow
      .getByRole("button", { name: "取消追更", exact: true })
      .click();
    await expect(categoryRow).toHaveCount(0);
    expect(await followRows(USER_A.username)).toHaveLength(2);
  });
});
