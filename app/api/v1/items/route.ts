import { z } from "zod";
import { fail, ok } from "@/lib/api/response";
import { DECADES } from "@/lib/categories";
import { listItems } from "@/lib/items";

const querySchema = z.object({
  keyword: z.string().trim().max(60).optional(),
  category: z.enum(["used", "play", "eat", "watch"]).optional(),
  decade: z.coerce.number().int().optional(),
  page: z.coerce.number().int().min(1).max(999).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const raw: Record<string, string | undefined> = {};

  for (const [key, value] of url.searchParams) {
    raw[key] = value === "" ? undefined : value;
  }

  const parsed = querySchema.safeParse(raw);

  if (!parsed.success) {
    return fail(
      400,
      "BAD_REQUEST",
      "查询参数不合法",
      parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  if (
    parsed.data.decade !== undefined &&
    !DECADES.includes(parsed.data.decade as (typeof DECADES)[number])
  ) {
    return fail(400, "BAD_REQUEST", "年代参数不合法", {
      allowed: DECADES,
    });
  }

  try {
    const result = await listItems({
      keyword: parsed.data.keyword,
      category: parsed.data.category,
      decade: parsed.data.decade,
      page: parsed.data.page,
      pageSize: parsed.data.pageSize,
    });

    return ok(result);
  } catch (error) {
    console.error("[api/items] 查询失败", error);
    return fail(500, "INTERNAL_ERROR", "条目查询失败");
  }
}
