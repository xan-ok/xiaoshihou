import { sql } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession } from "@/lib/auth/session";
import { hashPassword, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/auth/password";
import {
  formError,
  formRateLimited,
  isSameOrigin,
  readPayload,
  redirectTo,
  wantsJson,
} from "@/lib/auth/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { fail, ok } from "@/lib/api/response";
import { deferAnalyticsEvent } from "@/lib/analytics/server";
import { findSensitiveTerm } from "@/lib/content-filter";
import {
  LEGAL_PRIVACY_VERSION,
  LEGAL_TERMS_VERSION,
} from "@/lib/legal";

const USERNAME_PATTERN = /^[a-zA-Z0-9_\u4e00-\u9fa5]{3,20}$/;

function safeNext(value: string | undefined) {
  if (!value) return "/";
  return value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  const limited = rateLimit(
    `register:${clientIp(request)}`,
    10,
    10 * 60 * 1000,
  );
  if (!limited.ok) {
    return formRateLimited(request, "/register", limited.retryAfterSeconds);
  }

  const payload = await readPayload(request);
  const username = payload.username?.trim() ?? "";
  const password = payload.password ?? "";
  const confirm = payload.confirm ?? "";
  const next = safeNext(payload.next);
  const agreedToTerms = payload.agreeTerms === "yes";
  const confirmedAge = payload.ageConfirmed === "yes";

  if (!agreedToTerms) {
    return formError(
      request,
      "/register",
      "请先阅读并同意《用户协议》和《隐私政策》",
    );
  }

  if (!confirmedAge) {
    return formError(request, "/register", "请确认已满 14 周岁后再注册");
  }

  if (!USERNAME_PATTERN.test(username)) {
    return formError(
      request,
      "/register",
      "用户名需为 3–20 位中文、字母、数字或下划线",
    );
  }

  if (findSensitiveTerm(username)) {
    return formError(request, "/register", "用户名包含不适宜的词，请更换");
  }

  if (
    password.length < PASSWORD_MIN_LENGTH ||
    password.length > PASSWORD_MAX_LENGTH
  ) {
    return formError(
      request,
      "/register",
      `密码长度需为 ${PASSWORD_MIN_LENGTH}–${PASSWORD_MAX_LENGTH} 位`,
    );
  }

  if (password !== confirm) {
    return formError(request, "/register", "两次输入的密码不一致");
  }

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(sql`lower(${users.username}) = lower(${username})`)
    .limit(1);

  if (existing) {
    return formError(request, "/register", "该用户名已被占用");
  }

  const passwordHash = await hashPassword(password);

  try {
    const [created] = await db
      .insert(users)
      .values({
        username,
        passwordHash,
        termsVersion: LEGAL_TERMS_VERSION,
        privacyVersion: LEGAL_PRIVACY_VERSION,
        consentAt: new Date(),
      })
      .returning({ id: users.id, username: users.username });

    await createSession(created.id, {
      ip: clientIp(request),
      userAgent: request.headers.get("user-agent") ?? undefined,
    });

    await deferAnalyticsEvent({
      name: "signup",
      path: "/register",
      request,
      user: null,
    });

    if (wantsJson(request)) {
      return ok({ user: created });
    }

    return redirectTo(request, next);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return formError(request, "/register", "该用户名已被占用");
    }

    console.error("[auth/register] 注册失败", error);
    return formError(request, "/register", "注册失败，请稍后再试");
  }
}
