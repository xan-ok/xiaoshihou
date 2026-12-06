import { createHash, randomBytes } from "node:crypto";
import { after } from "next/server";
import { cookies, headers } from "next/headers";
import { z } from "zod";
import { db } from "@/db";
import { analyticsEvents } from "@/db/schema";
import { getSessionUser, type SessionUser } from "@/lib/auth/session";
import { isSameOrigin } from "@/lib/auth/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { isLocale, type Locale } from "@/lib/i18n/config";
import {
  ANALYTICS_EVENTS,
  ATTRIBUTION_COOKIE,
  ATTRIBUTION_MAX_AGE,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  VISITOR_COOKIE,
  VISITOR_MAX_AGE,
  type AnalyticsEventName,
} from "./constants";

type Attribution = {
  source?: string;
  medium?: string;
  campaign?: string;
  referrerDomain?: string;
};

export type AnalyticsContext = {
  visitorId: string;
  sessionId: string;
  locale: Locale | null;
  country: string | null;
  attribution: Attribution;
};

type CookieStore = Awaited<ReturnType<typeof cookies>>;

const HASH_SALT = process.env.ANALYTICS_HASH_SALT ?? "xiaoshihou.analytics.v1";

/** 只用于限流与缺失 Cookie 时的匿名标识；原始 IP 不落库。 */
export function hashIp(ip: string) {
  return createHash("sha256")
    .update(`${HASH_SALT}:${ip}`)
    .digest("hex")
    .slice(0, 32);
}

function randomId() {
  return randomBytes(16).toString("hex");
}

function clean(value: string | null | undefined, max: number) {
  const text = value?.trim();
  return text ? text.slice(0, max) : null;
}

function parseAttribution(value: string | undefined): Attribution {
  if (!value) return {};
  try {
    const parsed = JSON.parse(decodeURIComponent(value)) as Record<
      string,
      unknown
    >;
    return {
      source: typeof parsed.source === "string" ? parsed.source : undefined,
      medium: typeof parsed.medium === "string" ? parsed.medium : undefined,
      campaign:
        typeof parsed.campaign === "string" ? parsed.campaign : undefined,
      referrerDomain:
        typeof parsed.referrerDomain === "string"
          ? parsed.referrerDomain
          : undefined,
    };
  } catch {
    return {};
  }
}

function serializeAttribution(attribution: Attribution) {
  return encodeURIComponent(JSON.stringify(attribution));
}

function setAnonymousCookie(
  store: CookieStore,
  name: string,
  value: string,
  maxAge: number,
) {
  store.set(name, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
}

function localeFromPathname(pathname: string | null): Locale | null {
  const first = pathname?.split("?")[0]?.split("/")[1];
  return isLocale(first) ? first : null;
}

function headerValue(headersList: Headers, name: string) {
  return headersList.get(name)?.trim() || null;
}

/**
 * 读取匿名身份与归因。collect 路由允许创建 Cookie；服务端事件只复用已有身份，
 * 缺失时使用加盐哈希 IP / 随机会话，保证事件仍可写但不依赖原始 IP。
 */
export async function captureAnalyticsContext(options: {
  request?: Request;
  user?: SessionUser | null;
  createCookies?: boolean;
} = {}): Promise<AnalyticsContext | null> {
  const store = await cookies();
  const requestHeaders = options.request?.headers ?? (await headers());

  let user = options.user;
  if (user === undefined) {
    const hasSessionCookie = store.has("xs_session");
    user = hasSessionCookie ? await getSessionUser() : null;
  }
  // 管理员访问不计入统计。
  if (user?.role === "admin") return null;

  let visitorId = clean(store.get(VISITOR_COOKIE)?.value, 64);
  let sessionId = clean(store.get(SESSION_COOKIE)?.value, 64);
  const ip = options.request
    ? clientIp(options.request)
    : (headerValue(requestHeaders, "x-forwarded-for")?.split(",")[0]?.trim() ??
      headerValue(requestHeaders, "x-real-ip") ??
      "unknown");

  if (!visitorId) {
    if (options.createCookies) {
      visitorId = randomId();
      setAnonymousCookie(store, VISITOR_COOKIE, visitorId, VISITOR_MAX_AGE);
    } else {
      visitorId = `anon_${hashIp(ip)}`;
    }
  }

  if (!sessionId) {
    if (options.createCookies) {
      sessionId = randomId();
    } else {
      sessionId = `srv_${randomBytes(8).toString("hex")}`;
    }
  }
  if (options.createCookies) {
    setAnonymousCookie(store, SESSION_COOKIE, sessionId, SESSION_MAX_AGE);
  }

  const locale =
    localeFromPathname(headerValue(requestHeaders, "x-pathname")) ??
    localeFromPathname(
      options.request ? new URL(options.request.url).pathname : null,
    ) ??
    (isLocale(headerValue(requestHeaders, "x-locale"))
      ? (headerValue(requestHeaders, "x-locale") as Locale)
      : null);

  return {
    visitorId,
    sessionId,
    locale,
    country: clean(headerValue(requestHeaders, "cf-ipcountry"), 8),
    attribution: parseAttribution(store.get(ATTRIBUTION_COOKIE)?.value),
  };
}

type InsertInput = {
  name: AnalyticsEventName;
  path?: string | null;
  locale?: Locale | null;
  country?: string | null;
  itemId?: string | null;
  referrerDomain?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  metadata?: Record<string, unknown>;
  createdAt?: Date;
};

export async function insertAnalyticsEvent(
  input: InsertInput,
  context: AnalyticsContext,
) {
  await db.insert(analyticsEvents).values({
    visitorId: context.visitorId,
    sessionId: context.sessionId,
    name: input.name,
    path: clean(input.path, 300),
    locale: input.locale ?? context.locale,
    country: clean(input.country ?? context.country, 8),
    referrerDomain: clean(
      input.referrerDomain ?? context.attribution.referrerDomain,
      120,
    ),
    utmSource: clean(input.utmSource ?? context.attribution.source, 80),
    utmMedium: clean(input.utmMedium ?? context.attribution.medium, 80),
    utmCampaign: clean(
      input.utmCampaign ?? context.attribution.campaign,
      80,
    ),
    itemId: input.itemId ?? null,
    metadata: input.metadata ?? {},
    ...(input.createdAt ? { createdAt: input.createdAt } : {}),
  });
}

/**
 * 在响应结束后异步写事件，不阻塞页面渲染或接口响应。
 * 必须在请求作用域内调用。
 */
export async function deferAnalyticsEvent(
  input: InsertInput & {
    user?: SessionUser | null;
    request?: Request;
  },
) {
  const context = await captureAnalyticsContext({
    request: input.request,
    user: input.user,
  });
  if (!context) return;

  const { user: _user, request: _request, ...event } = input;
  void _user;
  void _request;
  after(async () => {
    try {
      await insertAnalyticsEvent(event, context);
    } catch (error) {
      console.error("[analytics] 服务端事件写入失败", error);
    }
  });
}

const clientEventSchema = z.object({
  name: z.enum(ANALYTICS_EVENTS),
  path: z.string().max(300).optional(),
  locale: z.enum(["zh-cn", "zh-tw", "en"]).optional(),
  itemId: z.string().uuid().optional(),
  referrer: z.string().max(500).optional(),
  utmSource: z.string().max(80).optional(),
  utmMedium: z.string().max(80).optional(),
  utmCampaign: z.string().max(80).optional(),
  metadata: z
    .record(
      z.string(),
      z.union([z.string().max(300), z.number(), z.boolean(), z.null()]),
    )
    .optional(),
});

function referrerDomain(value: string | undefined) {
  if (!value) return null;
  try {
    return new URL(value).hostname.slice(0, 120) || null;
  } catch {
    return null;
  }
}

/** 接收浏览器 sendBeacon / fetch keepalive 的匿名事件。 */
export async function handleAnalyticsCollect(request: Request) {
  if (!isSameOrigin(request)) {
    return new Response(null, { status: 403 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return new Response(null, { status: 400 });
  }

  const parsed = clientEventSchema.safeParse(raw);
  if (!parsed.success) {
    return new Response(null, { status: 400 });
  }

  const context = await captureAnalyticsContext({
    request,
    createCookies: true,
  });
  if (!context) return new Response(null, { status: 204 });

  const limited = rateLimit(`analytics:${context.visitorId}`, 180, 60_000);
  if (!limited.ok) return new Response(null, { status: 204 });

  const payload = parsed.data;
  const domain = referrerDomain(payload.referrer);
  const utmSource = clean(payload.utmSource, 80);
  const utmMedium = clean(payload.utmMedium, 80);
  const utmCampaign = clean(payload.utmCampaign, 80);

  // 带 UTM 的落地页优先写入 30 天归因 Cookie。
  if (utmSource || utmMedium || utmCampaign || domain) {
    const attribution: Attribution = {
      source: utmSource ?? context.attribution.source,
      medium: utmMedium ?? context.attribution.medium,
      campaign: utmCampaign ?? context.attribution.campaign,
      referrerDomain: domain ?? context.attribution.referrerDomain,
    };
    context.attribution = attribution;
    const store = await cookies();
    setAnonymousCookie(
      store,
      ATTRIBUTION_COOKIE,
      serializeAttribution(attribution),
      ATTRIBUTION_MAX_AGE,
    );
  }

  const event: InsertInput = {
    name: payload.name,
    path: payload.path ?? null,
    locale: payload.locale ?? context.locale,
    itemId: payload.itemId ?? null,
    referrerDomain: domain,
    utmSource,
    utmMedium,
    utmCampaign,
    metadata: payload.metadata ?? {},
  };

  after(async () => {
    try {
      await insertAnalyticsEvent(event, context);
    } catch (error) {
      console.error("[analytics] 客户端事件写入失败", error);
    }
  });

  return new Response(null, { status: 204 });
}
