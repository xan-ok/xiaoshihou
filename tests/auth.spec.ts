import { expect, test } from "@playwright/test";
import {
  USER_A,
  dbRows,
  loginViaUI,
  logoutViaUI,
  shot,
  uniqueSuffix,
} from "./support";

// 每次运行使用独立来源 IP，避免本地开发服务器内存限流影响重复运行。
const forwardedIp = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(
  Math.random() * 200,
)}.9`;

test.use({ extraHTTPHeaders: { "x-forwarded-for": forwardedIp } });

test.describe("注册、登录与退出", () => {
  test("注册强制勾选协议与年龄确认，并通过真实表单完成注册", async ({
    page,
  }) => {
    const username = `e2e_reg_${uniqueSuffix()}`;
    const password = "E2e!Passw0rd2026";

    await page.goto("/zh-cn/register");
    await page.locator('input[name="username"]').fill(username);
    await page.locator('input[name="password"]').fill(password);
    await page.locator('input[name="confirm"]').fill(password);

    // 未勾选协议：浏览器原生校验阻止提交，服务端也不会创建账号。
    await page.getByRole("button", { name: "注册并登录" }).click();
    await expect(page).toHaveURL(/\/zh-cn\/register/);
    expect(
      await page
        .locator("#agreeTerms")
        .evaluate((el) => (el as HTMLInputElement).validity.valid),
    ).toBe(false);

    // 只勾协议、不勾年龄确认，仍然不能提交。
    await page.locator("#agreeTerms").check();
    await page.getByRole("button", { name: "注册并登录" }).click();
    await expect(page).toHaveURL(/\/zh-cn\/register/);
    expect(
      await page
        .locator("#ageConfirmed")
        .evaluate((el) => (el as HTMLInputElement).validity.valid),
    ).toBe(false);
    expect(
      await dbRows<{ count: string }>(
        "select count(*)::text as count from users where username = $1",
        [username],
      ),
    ).toEqual([{ count: "0" }]);

    await page.locator("#ageConfirmed").check();
    await shot(page, "auth-register-form");
    await Promise.all([
      page.waitForURL(/\/zh-cn(\?|$)/),
      page.getByRole("button", { name: "注册并登录" }).click(),
    ]);

    await expect(
      page.getByRole("button", { name: `账号菜单 · ${username}` }),
    ).toBeVisible();
    await shot(page, "auth-register-success");

    const rows = await dbRows<{ username: string }>(
      "select username from users where username = $1",
      [username],
    );
    expect(rows).toHaveLength(1);
  });

  test("密码错误提示与正常登录、退出", async ({ page }) => {
    await page.goto("/zh-cn/login");
    await page.getByLabel("用户名").fill(USER_A.username);
    await page.getByLabel("密码").fill("wrong-password-123");
    await page.getByRole("button", { name: "登录", exact: true }).click();
    await expect(page).toHaveURL(/error=/);
    await expect(page.locator('p[role="alert"]')).toContainText(
      "用户名或密码不正确",
    );
    await shot(page, "auth-login-error");

    // 错误跳转会重置表单，需要同时补填用户名和密码。
    await page.getByLabel("用户名").fill(USER_A.username);
    await page.getByLabel("密码").fill(USER_A.password);
    await Promise.all([
      page.waitForURL(/\/zh-cn(\?|$)/),
      page.getByRole("button", { name: "登录", exact: true }).click(),
    ]);
    await expect(
      page.getByRole("button", { name: `账号菜单 · ${USER_A.username}` }),
    ).toBeVisible();
    await shot(page, "auth-login-success");

    await page.getByRole("button", { name: /账号菜单/ }).click();
    await expect(page.getByRole("menuitem", { name: "退出" })).toBeVisible();
    await shot(page, "auth-account-menu");

    await Promise.all([
      page.waitForURL(/\/zh-cn(\?|$)/),
      page.getByRole("menuitem", { name: "退出" }).click(),
    ]);
    await expect(page.getByRole("link", { name: "登录", exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: /账号菜单/ }),
    ).toHaveCount(0);
    await shot(page, "auth-logout");
  });

  test("未登录访问受限页面会跳转或提示登录", async ({ page }) => {
    await page.goto("/zh-cn/me");
    await expect(
      page.getByRole("heading", { name: "先登录，再打开你的档案袋" }),
    ).toBeVisible();
    await shot(page, "auth-me-guest");

    await page.goto("/zh-cn/submit");
    await expect(page).toHaveURL(/\/zh-cn\/login\?next=/);
    await expect(page.getByRole("heading", { name: "登录" })).toBeVisible();

    await page.goto("/zh-cn/plaza/new");
    await expect(page).toHaveURL(/\/zh-cn\/login\?next=/);
  });

  test("404 页面与未知条目", async ({ page }) => {
    await page.goto("/zh-cn/this-page-does-not-exist");
    await expect(page.getByText("ERROR CODE / 404 · MEMORY NOT FOUND")).toBeVisible();
    await expect(page.getByRole("heading", { name: /这一页/ })).toBeVisible();
    await shot(page, "not-found-page");

    await page.goto("/zh-cn/item/not-a-valid-uuid");
    await expect(page.getByText("ERROR CODE / 404 · MEMORY NOT FOUND")).toBeVisible();
  });

  test("登录后可从页面直接退出（使用独立会话，不影响其他用例）", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      baseURL: "http://localhost:3000",
      extraHTTPHeaders: { "x-forwarded-for": forwardedIp },
    });
    const page = await context.newPage();
    await loginViaUI(page, USER_A);
    await page.goto("/zh-cn/me");
    await expect(
      page.getByRole("heading", { name: "个人中心" }).first(),
    ).toBeVisible();
    await logoutViaUI(page);
    await expect(
      page.getByRole("link", { name: "登录", exact: true }),
    ).toBeVisible();
    await context.close();
  });

  test("登录表单可通过 next 参数回到原页面", async ({ browser }) => {
    const context = await browser.newContext({
      baseURL: "http://localhost:3000",
    });
    const page = await context.newPage();
    await page.goto("/zh-cn/login?next=%2Fzh-cn%2Fme%2Finbox");
    await page.getByLabel("用户名").fill(USER_A.username);
    await page.getByLabel("密码").fill(USER_A.password);
    await Promise.all([
      page.waitForURL(/\/zh-cn\/me\/inbox/),
      page.getByRole("button", { name: "登录", exact: true }).click(),
    ]);
    await expect(page.getByRole("heading", { name: "收件箱" })).toBeVisible();
    await context.close();
  });
});
