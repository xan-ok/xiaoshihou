import { db } from "@/db";
import { feedback } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import {
  isSameOrigin,
  readPayload,
  redirectTo,
  wantsJson,
} from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { isFeedbackType } from "@/lib/feedback";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function backWithMessage(
  request: Request,
  key: "submitted" | "error",
  message: string,
) {
  return redirectTo(
    request,
    `/feedback?${key}=${encodeURIComponent(message)}`,
  );
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  const user = await getSessionUser();
  const payload = await readPayload(request);

  const limited = rateLimit(
    `feedback:${user?.id ?? clientIp(request)}`,
    5,
    60 * 60 * 1000,
  );
  if (!limited.ok) {
    if (wantsJson(request)) {
      return fail(429, "RATE_LIMITED", "反馈过于频繁，请稍后再试", {
        retryAfterSeconds: limited.retryAfterSeconds,
      });
    }
    return backWithMessage(request, "error", "反馈过于频繁，请稍后再试");
  }

  const type = payload.type?.trim() ?? "";
  const content = payload.content?.trim() ?? "";
  const contactEmail = payload.contactEmail?.trim() ?? "";

  if (!isFeedbackType(type)) {
    if (wantsJson(request)) return fail(400, "BAD_REQUEST", "请选择反馈类型");
    return backWithMessage(request, "error", "请选择反馈类型");
  }

  if (content.length < 5 || content.length > 2000) {
    if (wantsJson(request)) {
      return fail(400, "BAD_REQUEST", "反馈内容需为 5–2000 字");
    }
    return backWithMessage(request, "error", "反馈内容需为 5–2000 字");
  }

  if (contactEmail && !EMAIL_PATTERN.test(contactEmail)) {
    if (wantsJson(request)) {
      return fail(400, "BAD_REQUEST", "联系邮箱格式不正确");
    }
    return backWithMessage(request, "error", "联系邮箱格式不正确");
  }

  const [created] = await db
    .insert(feedback)
    .values({
      userId: user?.id ?? null,
      type,
      content,
      contactEmail: contactEmail || null,
    })
    .returning({ id: feedback.id });

  if (wantsJson(request)) {
    return ok({ feedback: { id: created.id } });
  }

  return backWithMessage(request, "submitted", "感谢反馈，我们会尽快查看");
}
