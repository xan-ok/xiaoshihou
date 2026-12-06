import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { I18nProvider } from "@/lib/i18n/client";
import { LOCALE_HTML_LANG, pick } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";

const META = {
  "zh-cn": {
    title: "小时候 · 老物件与旧时光",
    description:
      "记录并展示有年代感的老物件、旧游戏、零食与声音，让这些老东西不被遗忘。",
    skip: "跳到主要内容",
  },
  "zh-tw": {
    title: "小時候 · 老物件與舊時光",
    description:
      "記錄並展示有年代感的老物件、舊遊戲、零食與聲音，讓這些老東西不被遺忘。",
    skip: "跳至主要內容",
  },
  en: {
    title: "Childhood · Old Objects and Old Times",
    description:
      "An archive of vintage everyday objects, old games, snacks, and sounds, so these memories are not forgotten.",
    skip: "Skip to main content",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = pick(locale, META);
  return { title: copy.title, description: copy.description };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const copy = pick(locale, META);

  return (
    <html lang={LOCALE_HTML_LANG[locale]} className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <I18nProvider locale={locale}>
          <Suspense fallback={null}>
            <AnalyticsTracker />
          </Suspense>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brick focus:px-4 focus:py-2 focus:text-white"
          >
            {copy.skip}
          </a>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
