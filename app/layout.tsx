import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "小时候 · 老物件与旧时光",
  description:
    "记录并展示有年代感的老物件、旧游戏、零食与声音，让这些老东西不被遗忘。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brick focus:px-4 focus:py-2 focus:text-white"
        >
          跳到主要内容
        </a>
        {children}
      </body>
    </html>
  );
}
