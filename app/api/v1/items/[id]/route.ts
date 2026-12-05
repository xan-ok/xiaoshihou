import { fail, ok } from "@/lib/api/response";
import { getSessionUser } from "@/lib/auth/session";
import { getItemDetail } from "@/lib/items";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!UUID_PATTERN.test(id)) {
    return fail(400, "BAD_REQUEST", "条目 ID 格式不合法");
  }

  try {
    const item = await getItemDetail(id);

    if (!item) {
      return fail(404, "NOT_FOUND", "条目不存在");
    }

    const user = await getSessionUser();

    if (item.status !== "published" && user?.role !== "admin") {
      return fail(404, "NOT_FOUND", "条目不存在");
    }

    if (item.submitterBanned && user?.role !== "admin") {
      return fail(404, "NOT_FOUND", "条目不存在");
    }

    return ok(item);
  } catch (error) {
    console.error("[api/items/:id] 查询失败", error);
    return fail(500, "INTERNAL_ERROR", "条目查询失败");
  }
}
