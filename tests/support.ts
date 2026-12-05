import "dotenv/config";
import { expect, type Browser, type BrowserContext, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";
import {
  AUTH_DIR,
  BASE_URL,
  REPORT_DIR,
  USER_A,
  USER_B,
  USERS_FILE,
} from "./test-users";

export { BASE_URL, USER_A, USER_B };

export type TestUser = { username: string; password: string };

export function getUsers(): { userA: TestUser; userB: TestUser } {
  if (!fs.existsSync(USERS_FILE)) {
    throw new Error("测试账号未初始化，请先运行 global-setup");
  }
  return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
}

export function statePath(username: string) {
  return path.join(AUTH_DIR, `${username}.json`);
}

export async function openAs(
  browser: Browser,
  user: TestUser,
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({
    baseURL: BASE_URL,
    storageState: statePath(user.username),
    locale: "zh-CN",
    viewport: { width: 1280, height: 900 },
  });
  const page = await context.newPage();
  return { context, page };
}

/** 关键流程截图，统一输出到 docs/test-reports/，按功能命名。 */
export async function shot(page: Page, name: string) {
  fs.mkdirSync(REPORT_DIR, { recursive: true });
  await page.screenshot({
    path: path.join(REPORT_DIR, `${name}.png`),
    fullPage: true,
  });
}

export async function loginViaUI(page: Page, user: TestUser, next = "/zh-cn") {
  await page.goto(`/zh-cn/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("用户名").fill(user.username);
  await page.getByLabel("密码").fill(user.password);
  await Promise.all([
    page.waitForURL((url) => !url.pathname.includes("/login")),
    page.getByRole("button", { name: "登录", exact: true }).click(),
  ]);
}

export async function logoutViaUI(page: Page) {
  await page.getByRole("button", { name: /账号菜单/ }).click();
  await Promise.all([
    page.waitForURL((url) => !url.pathname.includes("/me")),
    page.getByRole("menuitem", { name: "退出" }).click(),
  ]);
}

export function uniqueSuffix() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

export async function firstPublishedItem(page: Page) {
  const response = await page.request.get(
    "/api/v1/items?page=1&pageSize=1&sort=latest",
  );
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  expect(body.data.items.length).toBeGreaterThan(0);
  return body.data.items[0] as {
    id: string;
    title: string;
    category: string;
    region: string;
    yearStart: number;
    yearEnd: number;
  };
}

export async function dbRows<T = Record<string, unknown>>(
  query: string,
  params: unknown[] = [],
): Promise<T[]> {
  const sql = postgres(
    process.env.DATABASE_URL ??
      "postgres://pb@localhost:5432/xiaoshihou_dev",
    { max: 1, onnotice: () => {} },
  );
  try {
    return (await sql.unsafe(query, params as never[])) as T[];
  } finally {
    await sql.end({ timeout: 5 });
  }
}

export async function dbExec(query: string, params: unknown[] = []) {
  await dbRows(query, params);
}
