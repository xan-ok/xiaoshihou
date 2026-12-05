import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import type { Browser, BrowserContext, Page } from "@playwright/test";
import { AUTH_DIR, BASE_URL } from "./test-users";
import { dbRows } from "./support";

export const ADMIN_CREDENTIALS_FILE = path.join(
  process.cwd(),
  "storage",
  "credentials",
  "admin.txt",
);
export const ADMIN_STATE = path.join(AUTH_DIR, "admin.json");

/**
 * 管理员凭据只存在于被 .gitignore 忽略的 storage/credentials/admin.txt。
 * 测试不硬编码密码，读取失败时给出明确提示。
 */
export function adminCredentials(): { username: string; password: string } {
  if (!fs.existsSync(ADMIN_CREDENTIALS_FILE)) {
    throw new Error(`缺少管理员凭据文件：${ADMIN_CREDENTIALS_FILE}`);
  }
  const text = fs.readFileSync(ADMIN_CREDENTIALS_FILE, "utf8");
  const username = text.match(/用户名：\s*(.+)/)?.[1]?.trim();
  const password = text.match(/密码：\s*(.+)/)?.[1]?.trim();
  if (!username || !password) {
    throw new Error(`无法从 ${ADMIN_CREDENTIALS_FILE} 解析用户名或密码`);
  }
  return { username, password };
}

export async function openAdmin(
  browser: Browser,
): Promise<{ context: BrowserContext; page: Page }> {
  if (!fs.existsSync(ADMIN_STATE)) {
    throw new Error("管理员登录状态未初始化，请先运行 global-setup");
  }
  const context = await browser.newContext({
    baseURL: BASE_URL,
    storageState: ADMIN_STATE,
    locale: "zh-CN",
    viewport: { width: 1280, height: 900 },
  });
  const page = await context.newPage();
  return { context, page };
}

async function rows<T>(query: string, params: unknown[] = []): Promise<T[]> {
  return dbRows<T>(query, params);
}

export async function createUserFrom(
  sourceUsername: string,
  username: string,
): Promise<string> {
  const [row] = await rows<{ id: string }>(
    `insert into users (username, password_hash)
     select $1, password_hash from users where username = $2
     returning id`,
    [username, sourceUsername],
  );
  return row.id;
}

export async function createItem(options: {
  title: string;
  creator: string;
  status?: "pending" | "published" | "offline";
  category?: "used" | "play" | "eat" | "watch";
  region?:
    | "mainland"
    | "hong_kong"
    | "taiwan"
    | "usa"
    | "japan"
    | "uk"
    | "korea"
    | "southeast_asia"
    | "other";
  yearStart?: number;
  yearEnd?: number;
  summary?: string;
  content?: string;
  aliases?: string[];
}): Promise<string> {
  const {
    title,
    creator,
    status = "pending",
    category = "used",
    region = "mainland",
    yearStart = 1980,
    yearEnd = 1990,
    summary = "E2E 自动化测试摘要",
    content = "E2E 自动化测试主介绍。",
    aliases = [],
  } = options;

  const [item] = await rows<{ id: string }>(
    `insert into items
       (title, category, region, year_start, year_end, summary, content, status, created_by)
     select $1, $2::item_category, $3::item_region, $4, $5, $6, $7, $8::item_status, id
     from users where username = $9
     returning id`,
    [
      title,
      category,
      region,
      yearStart,
      yearEnd,
      summary,
      content,
      status,
      creator,
    ],
  );

  for (const alias of aliases) {
    await rows(
      `insert into item_aliases (item_id, alias) values ($1, $2)
       on conflict do nothing`,
      [item.id, alias],
    );
  }

  return item.id;
}

export async function createPost(options: {
  title: string;
  author: string;
  content?: string;
}): Promise<string> {
  const [post] = await rows<{ id: string }>(
    `insert into posts (title, content, status, author_id)
     select $1, $2, 'visible', id from users where username = $3
     returning id`,
    [options.title, options.content ?? "E2E 自动化测试帖子正文。", options.author],
  );
  return post.id;
}

export async function createComment(options: {
  itemId: string;
  author: string;
  content: string;
}): Promise<string> {
  const [comment] = await rows<{ id: string }>(
    `insert into comments (item_id, user_id, content, status)
     select $1, id, $2, 'visible' from users where username = $3
     returning id`,
    [options.itemId, options.content, options.author],
  );
  return comment.id;
}

export async function createSupplement(options: {
  itemId: string;
  author: string;
  content: string;
}): Promise<string> {
  const [supplement] = await rows<{ id: string }>(
    `insert into supplements (item_id, user_id, content, status)
     select $1, id, $2, 'hidden' from users where username = $3
     returning id`,
    [options.itemId, options.content, options.author],
  );
  return supplement.id;
}

export async function createReport(options: {
  reporter: string;
  targetType: "post" | "item" | "item_comment" | "post_comment" | "supplement" | "user";
  targetId: string;
  reason?: string;
  detail?: string;
}): Promise<string> {
  const [report] = await rows<{ id: string }>(
    `insert into reports (reporter_id, target_type, target_id, reason, detail)
     select id, $2::report_target_type, $3, $4, $5
     from users where username = $1
     returning id`,
    [
      options.reporter,
      options.targetType,
      options.targetId,
      options.reason ?? "spam",
      options.detail ?? "E2E 自动化测试举报说明",
    ],
  );
  return report.id;
}

export async function createFeedback(options: {
  author: string;
  type?: "bug" | "suggestion" | "content" | "account" | "other";
  content: string;
}): Promise<string> {
  const [feedback] = await rows<{ id: string }>(
    `insert into feedback (user_id, type, content)
     select id, $2::feedback_type, $3 from users where username = $1
     returning id`,
    [options.author, options.type ?? "suggestion", options.content],
  );
  return feedback.id;
}

export async function itemStatus(itemId: string) {
  const [row] = await rows<{
    status: string;
    approved_at: string | null;
    merged_into_id: string | null;
  }>(
    `select status, approved_at, merged_into_id from items where id = $1`,
    [itemId],
  );
  return row;
}

export async function userBannedAt(username: string) {
  const [row] = await rows<{ banned_at: string | null }>(
    `select banned_at from users where username = $1`,
    [username],
  );
  return row?.banned_at ?? null;
}
