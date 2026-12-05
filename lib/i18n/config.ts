export const LOCALES = ["zh-cn", "zh-tw", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "zh-cn";

/** 用户手动切换语言时写入；有 cookie 时优先于 IP 与 Accept-Language。 */
export const LOCALE_COOKIE = "xs_locale";

export const LOCALE_HTML_LANG: Record<Locale, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-Hant",
  en: "en",
};

/** 语言切换器里展示的自称，始终用该语言本身书写。 */
export const LOCALE_NAMES: Record<Locale, string> = {
  "zh-cn": "简体中文",
  "zh-tw": "繁體中文",
  en: "English",
};

export const LOCALE_SHORT: Record<Locale, string> = {
  "zh-cn": "简",
  "zh-tw": "繁",
  en: "EN",
};

/** 标题、摘要等数据字段的三语容器。 */
export type LocalizedCopy<T> = Record<Locale, T>;

/** 取出当前语言的文案；允许 as const 的三语文案保持字面量类型。 */
export function pick<C extends Record<Locale, unknown>>(
  locale: Locale,
  copy: C,
): C[Locale] {
  return copy[locale];
}

export function isLocale(value: string | null | undefined): value is Locale {
  return Boolean(value) && (LOCALES as readonly string[]).includes(value!);
}

export function normalizeLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** 给站内绝对路径加上语言前缀；外部链接、协议链接、锚点保持原样。 */
export function withLocalePath(locale: Locale, href: string): string {
  if (!href.startsWith("/")) return href;
  if (href.startsWith("//")) return href;
  if (
    href === "/api" ||
    href.startsWith("/api/") ||
    href.startsWith("/_next/")
  ) {
    return href;
  }

  const first = href.split("/")[1] ?? "";
  if (isLocale(first)) return href;

  return href === "/" ? `/${locale}` : `/${locale}${href}`;
}

/** 把当前路径切换到目标语言，保留查询串与哈希。 */
export function switchLocalePath(
  pathname: string,
  locale: Locale,
  search = "",
  hash = "",
): string {
  const segments = pathname.split("/");
  if (isLocale(segments[1])) {
    segments[1] = locale;
  } else {
    segments.splice(1, 0, locale);
  }
  const base = segments.join("/") || `/${locale}`;
  return `${base}${search}${hash}`;
}

const COUNTRY_LOCALE: Record<string, Locale> = {
  CN: "zh-cn",
  TW: "zh-tw",
  HK: "zh-tw",
  MO: "zh-tw",
};

/**
 * IP 归属地优先：中国大陆 → 简体，港澳台 → 繁体，其余国家/地区 → 英文。
 * 无法识别（没有 Cloudflare 头或 XX/T1）时再看 Accept-Language。
 */
export function localeFromCountry(
  country: string | null | undefined,
): Locale | null {
  if (!country) return null;
  const code = country.trim().toUpperCase();
  if (!code || code === "XX" || code === "T1") return null;
  return COUNTRY_LOCALE[code] ?? "en";
}

function localeFromTag(tag: string): Locale | null {
  const value = tag.trim().toLowerCase().replace("_", "-");
  if (!value) return null;
  if (value.startsWith("zh")) {
    if (
      value.includes("hant") ||
      value.includes("tw") ||
      value.includes("hk") ||
      value.includes("mo")
    ) {
      return "zh-tw";
    }
    return "zh-cn";
  }
  if (value.startsWith("en")) return "en";
  return null;
}

/** 解析 Accept-Language，按 q 值从高到低取第一个受支持语言。 */
export function localeFromAcceptLanguage(
  header: string | null | undefined,
): Locale | null {
  if (!header) return null;

  const candidates = header
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      let q = 1;
      for (const param of params) {
        const [key, value] = param.trim().split("=");
        if (key === "q") {
          const parsed = Number(value);
          if (Number.isFinite(parsed)) q = parsed;
        }
      }
      return { tag, q, index };
    })
    .filter((item) => item.tag && item.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);

  for (const candidate of candidates) {
    const locale = localeFromTag(candidate.tag);
    if (locale) return locale;
  }

  return null;
}

export function detectLocale(input: {
  cookie?: string | null;
  country?: string | null;
  acceptLanguage?: string | null;
}): Locale {
  if (isLocale(input.cookie)) return input.cookie;

  const byCountry = localeFromCountry(input.country);
  if (byCountry) return byCountry;

  const byHeader = localeFromAcceptLanguage(input.acceptLanguage);
  if (byHeader) return byHeader;

  return DEFAULT_LOCALE;
}
