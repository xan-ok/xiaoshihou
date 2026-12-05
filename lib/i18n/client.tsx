"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_LOCALE, pick, type Locale } from "./config";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export function I18nProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** 客户端组件里取三语文案，与服务端 pick 使用同一套数据结构。 */
export function useCopy<C extends Record<Locale, unknown>>(copy: C): C[Locale] {
  return pick(useLocale(), copy);
}
