"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  DEFAULT_LOCALE,
  LOCALE_HTML_LANG,
  isLocale,
  pick,
  type Locale,
} from "./config";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export function I18nProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const pathLocale = pathname?.split("/")[1];
  // 客户端切换语言时根布局不会重建，用路径前缀保证 Provider 与页面语言同步。
  const resolved = isLocale(pathLocale) ? pathLocale : locale;

  useEffect(() => {
    document.documentElement.lang = LOCALE_HTML_LANG[resolved];
  }, [resolved]);

  return (
    <LocaleContext.Provider value={resolved}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** 客户端组件里取三语文案，与服务端 pick 使用同一套数据结构。 */
export function useCopy<C extends Record<Locale, unknown>>(copy: C): C[Locale] {
  return pick(useLocale(), copy);
}
