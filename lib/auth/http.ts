import { NextResponse } from "next/server";
import { fail } from "@/lib/api/response";
import { localeFromRequest, translateApiMessage } from "@/lib/i18n/api";
import { isLocale, withLocalePath } from "@/lib/i18n/config";

export function wantsJson(request: Request) {
  return (
    request.headers.get("content-type")?.includes("application/json") ?? false
  );
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function readPayload(request: Request) {
  if (wantsJson(request)) {
    const data = (await request.json()) as Record<string, unknown>;
    const payload: Record<string, string> = {};
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === "string") payload[key] = value;
    }
    return payload;
  }

  const formData = await request.formData();
  const payload: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") payload[key] = value;
  }
  return payload;
}

export function redirectTo(
  request: Request,
  path: string,
  status = 303,
) {
  const locale = localeFromRequest(request);
  const url = new URL(path, request.url);

  if (url.origin === new URL(request.url).origin) {
    const first = url.pathname.split("/")[1] ?? "";
    if (!isLocale(first) && !url.pathname.startsWith("/api")) {
      url.pathname = withLocalePath(locale, url.pathname);
    }

    // 错误/提示消息可能放在任意查询参数里，统一按当前语言翻译。
    for (const [key, value] of url.searchParams) {
      const translated = translateApiMessage(locale, value);
      if (translated !== value) url.searchParams.set(key, translated);
    }
  }

  return NextResponse.redirect(url, status);
}

export function formError(
  request: Request,
  path: string,
  message: string,
) {
  if (wantsJson(request)) {
    return fail(400, "BAD_REQUEST", message);
  }

  const separator = path.includes("?") ? "&" : "?";
  return redirectTo(
    request,
    `${path}${separator}error=${encodeURIComponent(message)}`,
  );
}

export function formRateLimited(
  request: Request,
  path: string,
  retryAfterSeconds: number,
) {
  if (wantsJson(request)) {
    const response = fail(
      429,
      "RATE_LIMITED",
      "操作过于频繁，请稍后再试",
      { retryAfterSeconds },
    );
    response.headers.set("Retry-After", String(retryAfterSeconds));
    return response;
  }

  return formError(request, path, "操作过于频繁，请稍后再试");
}
