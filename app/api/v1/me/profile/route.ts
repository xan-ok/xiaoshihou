import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { users } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import { isSameOrigin } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";

const MAX_BIO_LENGTH = 500;

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  const user = await getSessionUser();
  if (!user) return fail(401, "UNAUTHORIZED", "请先登录");

  const payload = (await request.json().catch(() => null)) as {
    bio?: unknown;
  } | null;

  if (!payload || typeof payload.bio !== "string") {
    return fail(400, "BAD_REQUEST", "个人介绍格式不合法");
  }

  const bio = payload.bio.trim();
  if (bio.length > MAX_BIO_LENGTH) {
    return fail(400, "BAD_REQUEST", `个人介绍不能超过 ${MAX_BIO_LENGTH} 字`);
  }

  await db
    .update(users)
    .set({ bio: bio || null, updatedAt: new Date() })
    .where(eq(users.id, user.id));

  revalidatePath("/me");

  return ok({ bio: bio || null });
}
