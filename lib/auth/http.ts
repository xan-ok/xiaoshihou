import { NextResponse } from "next/server";
import { fail } from "@/lib/api/response";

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
  return NextResponse.redirect(new URL(path, request.url), status);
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
