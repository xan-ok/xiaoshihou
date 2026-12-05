import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { users } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import { isSameOrigin } from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import {
  hasSensitiveContent,
  SENSITIVE_CONTENT_MESSAGE,
} from "@/lib/content-filter";

const MAX_BIO_LENGTH = 500;

function normalizeBirthday(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const parsed = new Date(`${value}T00:00:00Z`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== value ||
    year < 1900 ||
    year > new Date().getUTCFullYear()
  ) {
    return null;
  }

  return value;
}

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  const user = await getSessionUser();
  if (!user) return fail(401, "UNAUTHORIZED", "请先登录");

  const payload = (await request.json().catch(() => null)) as {
    bio?: unknown;
    birthday?: unknown;
  } | null;

  if (
    !payload ||
    (payload.bio === undefined && payload.birthday === undefined)
  ) {
    return fail(400, "BAD_REQUEST", "没有可保存的资料");
  }

  const updates: {
    bio?: string | null;
    birthday?: string | null;
    updatedAt: Date;
  } = { updatedAt: new Date() };

  if (payload.bio !== undefined) {
    if (typeof payload.bio !== "string") {
      return fail(400, "BAD_REQUEST", "个人介绍格式不合法");
    }
    const bio = payload.bio.trim();
    if (bio.length > MAX_BIO_LENGTH) {
      return fail(400, "BAD_REQUEST", `个人介绍不能超过 ${MAX_BIO_LENGTH} 字`);
    }
    if (hasSensitiveContent(bio)) {
      return fail(400, "BAD_REQUEST", SENSITIVE_CONTENT_MESSAGE);
    }
    updates.bio = bio || null;
  }

  if (payload.birthday !== undefined) {
    if (payload.birthday === null || payload.birthday === "") {
      updates.birthday = null;
    } else if (typeof payload.birthday === "string") {
      const birthday = normalizeBirthday(payload.birthday);
      if (!birthday) {
        return fail(400, "BAD_REQUEST", "生日需为 1900 年至今的有效日期");
      }
      updates.birthday = birthday;
    } else {
      return fail(400, "BAD_REQUEST", "生日格式不合法");
    }
  }

  await db.update(users).set(updates).where(eq(users.id, user.id));

  revalidatePath("/me");
  revalidatePath(`/u/${user.username}`);

  return ok({
    ...(updates.bio !== undefined ? { bio: updates.bio } : {}),
    ...(updates.birthday !== undefined
      ? { birthday: updates.birthday }
      : {}),
  });
}
