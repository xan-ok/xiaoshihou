import { sql } from "drizzle-orm";
import { db } from "@/db";
import { fail, ok } from "@/lib/api/response";

export async function GET() {
  const startedAt = Date.now();

  try {
    await db.execute(sql`select 1`);

    return ok({
      status: "ok",
      database: "ok",
      latencyMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[health] 数据库检查失败", error);

    return fail(503, "SERVICE_UNAVAILABLE", "数据库不可用", {
      latencyMs: Date.now() - startedAt,
    });
  }
}
