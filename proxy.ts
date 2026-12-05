import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  detectLocale,
  isLocale,
  LOCALE_COOKIE,
} from "@/lib/i18n/config";

/**
 * 所有页面必须有语言前缀。Proxy 负责：
 * 1. 已有前缀的请求直接放行，并把语言写入 x-locale；
 * 2. 无前缀的页面请求按 cookie → CF-IPCountry → Accept-Language → 简中 判断后跳转；
 * 3. /api 保持无前缀，但仍注入 x-locale 供错误文案使用。
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split("/")[1] ?? "";
  const pathLocale = isLocale(firstSegment) ? firstSegment : null;

  const locale =
    pathLocale ??
    detectLocale({
      cookie: request.cookies.get(LOCALE_COOKIE)?.value,
      country: request.headers.get("cf-ipcountry"),
      acceptLanguage: request.headers.get("accept-language"),
    });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-locale", locale);
  requestHeaders.set("x-pathname", pathname);

  if (pathLocale || pathname === "/api" || pathname.startsWith("/api/")) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|.*\\..*).*)"],
};
