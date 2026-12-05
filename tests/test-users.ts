import path from "node:path";

export const BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export const AUTH_DIR = path.join(process.cwd(), "tests", ".auth");
export const USERS_FILE = path.join(AUTH_DIR, "users.json");
export const REPORT_DIR = path.join(process.cwd(), "docs", "test-reports");

export const TEST_PASSWORD = "E2e!Passw0rd2026";

export const USER_A = { username: "e2e_alice", password: TEST_PASSWORD };
export const USER_B = { username: "e2e_bob", password: TEST_PASSWORD };

export const TEST_USER_PREFIX = "e2e_";
