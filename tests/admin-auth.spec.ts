import { expect, test } from "@playwright/test";
import {
  ADMIN_STATE,
  adminCredentials,
} from "./admin-support";
import { BASE_URL, USER_A, shot, statePath } from "./support";

const forwardedIp = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(
  Math.random() * 200,
)}.203`;

test.use({ extraHTTPHeaders: { "x-forwarded-for": forwardedIp } });

test.describe("未登录访问后台", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("未登录访问后台会跳转到登录页并带上返回地址", async ({ page }) => {
    await page.goto("/zh-cn/admin");
    await expect(page).toHaveURL(/\/zh-cn\/login\?next=/);
    await expect(page.getByRole("heading", { name: "登录" })).toBeVisible();
    await shot(page, "admin-guest-redirect");
  });
});

test.describe("普通用户访问后台", () => {
  test.use({ storageState: statePath(USER_A.username) });

  test("普通用户访问后台被拒绝并显示 404", async ({ page }) => {
    await page.goto("/zh-cn/admin");
    await expect(
      page.getByText("ERROR CODE / 404 · MEMORY NOT FOUND"),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /这一页/ }),
    ).toBeVisible();
    await shot(page, "admin-forbidden");
  });
});

test.describe("管理员登录、概览与三语", () => {
  test.use({ storageState: ADMIN_STATE });

  test("管理员通过真实登录表单进入后台概览", async ({ browser }) => {
    const admin = adminCredentials();
    const context = await browser.newContext({
      baseURL: BASE_URL,
      storageState: { cookies: [], origins: [] },
    });
    const page = await context.newPage();

    await page.goto("/zh-cn/login?next=%2Fzh-cn%2Fadmin");
    await page.getByLabel("用户名").fill(admin.username);
    await page.getByLabel("密码").fill(admin.password);
    await Promise.all([
      page.waitForURL(/\/zh-cn\/admin$/),
      page.getByRole("button", { name: "登录", exact: true }).click(),
    ]);

    await expect(
      page.getByRole("heading", { name: "今天的档案柜" }),
    ).toBeVisible();
    const nav = page.getByRole("navigation", { name: "后台导航" });
    await expect(nav).toBeVisible();
    for (const label of ["概览", "条目", "举报", "反馈", "站内信", "用户"]) {
      await expect(nav.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(page.getByText(`管理员：${admin.username}`)).toBeVisible();
    await shot(page, "admin-login-dashboard");
    await context.close();
  });

  test("后台概览与导航在繁中、英文下正常渲染", async ({ page }) => {
    await page.goto("/zh-tw/admin");
    await expect(
      page.getByRole("heading", { name: "今天的檔案櫃" }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "後台導覽" }),
    ).toBeVisible();
    await expect(page.getByText(/管理員：/)).toBeVisible();
    await shot(page, "admin-dashboard-zh-tw");

    await page.goto("/en/admin");
    await expect(
      page.getByRole("heading", { name: "Today's filing cabinet" }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Admin navigation" }),
    ).toBeVisible();
    await expect(page.getByText(/Admin:\s/)).toBeVisible();
    await shot(page, "admin-dashboard-en");
  });

  test("后台关键页面在 375 / 768 / 1024 / 1440 四端冒烟", async ({ page }) => {
    const pages = [
      { path: "/zh-cn/admin", heading: "今天的档案柜" },
      { path: "/zh-cn/admin/items", heading: "条目管理" },
      { path: "/zh-cn/admin/reports", heading: "举报处置" },
      { path: "/zh-cn/admin/users", heading: "用户" },
      { path: "/zh-cn/admin/messages", heading: "站内信" },
    ];

    for (const width of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const target of pages) {
        await page.goto(target.path);
        await expect(
          page.getByRole("heading", { name: target.heading }).first(),
        ).toBeVisible();
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(
          overflow,
          `${target.path} 在 ${width}px 宽度下出现横向滚动`,
        ).toBeLessThanOrEqual(2);
      }

      await page.goto("/zh-cn/admin");
      await expect(
        page.getByRole("navigation", { name: "后台导航" }),
      ).toBeVisible();
      await shot(page, `admin-responsive-${width}`);
    }
  });
});
