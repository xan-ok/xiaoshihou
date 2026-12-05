import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";

/** 所有页面都在 /[locale] 下；非法语言前缀直接 404。 */
export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return children;
}
