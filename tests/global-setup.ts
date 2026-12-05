import { request } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { cleanupTestData } from "./cleanup";
import {
  AUTH_DIR,
  BASE_URL,
  REPORT_DIR,
  USER_A,
  USER_B,
  USERS_FILE,
} from "./test-users";

async function register(
  user: { username: string; password: string },
  forwardedIp: string,
) {
  const context = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: { "x-forwarded-for": forwardedIp },
  });

  try {
    const response = await context.post("/api/v1/auth/register", {
      data: {
        username: user.username,
        password: user.password,
        confirm: user.password,
        agreeTerms: "yes",
        ageConfirmed: "yes",
        next: "/zh-cn",
      },
    });

    if (!response.ok()) {
      throw new Error(
        `测试账号注册失败 ${user.username}: ${response.status()} ${await response.text()}`,
      );
    }

    await context.storageState({
      path: path.join(AUTH_DIR, `${user.username}.json`),
    });
  } finally {
    await context.dispose();
  }
}

export default async function globalSetup() {
  fs.mkdirSync(AUTH_DIR, { recursive: true });
  fs.mkdirSync(REPORT_DIR, { recursive: true });

  await cleanupTestData();

  const runTag = Date.now().toString(36);
  await register(USER_A, `10.${runTag.slice(-2)}.1.1`);
  await register(USER_B, `10.${runTag.slice(-2)}.1.2`);

  fs.writeFileSync(
    USERS_FILE,
    JSON.stringify({ userA: USER_A, userB: USER_B }, null, 2),
  );
}
