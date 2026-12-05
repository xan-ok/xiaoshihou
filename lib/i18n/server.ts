import { cache } from "react";
import { headers } from "next/headers";
import { normalizeLocale, type Locale } from "./config";

/**
 * 当前请求语言。Proxy 会把最终语言写入 x-locale，页面、Server Action 与
 * Route Handler 都能直接读取，不需要逐层传参。
 */
export const getLocale = cache(async (): Promise<Locale> => {
  const store = await headers();
  return normalizeLocale(store.get("x-locale"));
});
