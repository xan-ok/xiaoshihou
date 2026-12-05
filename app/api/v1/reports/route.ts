import { db } from "@/db";
import { reports } from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import {
  isSameOrigin,
  readPayload,
  redirectTo,
  wantsJson,
} from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import {
  findReportableTarget,
  isReportReason,
  isReportTargetType,
  type ReportTargetType,
} from "@/lib/reports";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function safePath(value: string | undefined) {
  if (!value) return "/";
  return value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

function backWithMessage(
  request: Request,
  path: string,
  anchor: string,
  key: "report" | "reportError",
  message: string,
) {
  const separator = path.includes("?") ? "&" : "?";
  const hash = anchor ? `#${encodeURIComponent(anchor)}` : "";
  return redirectTo(
    request,
    `${path}${separator}${key}=${encodeURIComponent(message)}${hash}`,
  );
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  const user = await getSessionUser();
  if (!user) {
    if (wantsJson(request)) {
      return fail(401, "UNAUTHORIZED", "请先登录");
    }
    const payload = await readPayload(request);
    const next = safePath(payload.next);
    return redirectTo(request, `/login?next=${encodeURIComponent(next)}`);
  }

  const payload = await readPayload(request);
  const next = safePath(payload.next);

  const limited = rateLimit(`report:${user.id}`, 10, 10 * 60 * 1000);
  if (!limited.ok) {
    if (wantsJson(request)) {
      return fail(429, "RATE_LIMITED", "操作过于频繁，请稍后再试");
    }
    return backWithMessage(
      request,
      next,
      "",
      "reportError",
      "操作过于频繁，请稍后再试",
    );
  }

  const targetType = payload.targetType?.trim() ?? "";
  const targetId = payload.targetId?.trim() ?? "";
  const reason = payload.reason?.trim() ?? "";
  const detail = payload.detail?.trim() ?? "";
  const anchor = payload.anchor?.trim() ?? "";

  if (!isReportTargetType(targetType)) {
    if (wantsJson(request)) return fail(400, "BAD_REQUEST", "举报对象不合法");
    return backWithMessage(request, next, anchor, "reportError", "举报对象不合法");
  }

  if (!UUID_PATTERN.test(targetId)) {
    if (wantsJson(request)) return fail(400, "BAD_REQUEST", "举报对象不存在");
    return backWithMessage(request, next, anchor, "reportError", "举报对象不存在");
  }

  if (!isReportReason(reason)) {
    if (wantsJson(request)) return fail(400, "BAD_REQUEST", "请选择举报原因");
    return backWithMessage(request, next, anchor, "reportError", "请选择举报原因");
  }

  if (detail.length < 1 || detail.length > 500) {
    if (wantsJson(request)) {
      return fail(400, "BAD_REQUEST", "请填写 1–500 字的举报说明");
    }
    return backWithMessage(
      request,
      next,
      anchor,
      "reportError",
      "请填写 1–500 字的举报说明",
    );
  }

  const target = await findReportableTarget(
    targetType as ReportTargetType,
    targetId,
  );

  if (!target) {
    if (wantsJson(request)) {
      return fail(404, "NOT_FOUND", "举报对象不存在或已不可见");
    }
    return backWithMessage(
      request,
      next,
      anchor,
      "reportError",
      "举报对象不存在或已不可见",
    );
  }

  const [created] = await db
    .insert(reports)
    .values({
      reporterId: user.id,
      targetType,
      targetId,
      reason,
      detail,
    })
    .onConflictDoNothing()
    .returning({ id: reports.id });

  if (!created) {
    if (wantsJson(request)) {
      return fail(409, "CONFLICT", "你已举报过该内容，请等待处理");
    }
    return backWithMessage(
      request,
      next,
      anchor,
      "reportError",
      "你已举报过该内容，请等待处理",
    );
  }

  if (wantsJson(request)) {
    return ok({ report: { id: created.id } });
  }

  return backWithMessage(
    request,
    next,
    anchor,
    "report",
    "举报已提交，管理员会尽快处理",
  );
}
