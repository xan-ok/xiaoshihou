"use client";

import { LocaleLink } from "@/components/locale-link";
import { useCopy } from "@/lib/i18n/client";

const COPY = {
  "zh-cn": {
    title: "档案柜卡住了",
    body: "读取这一页时出了点问题。可以重试一次，或者先回到首页。",
    retry: "再试一次",
    home: "回到首页",
  },
  "zh-tw": {
    title: "檔案櫃卡住了",
    body: "讀取這一頁時出了點問題。可以重試一次，或者先回到首頁。",
    retry: "再試一次",
    home: "回到首頁",
  },
  en: {
    title: "The archive drawer is stuck",
    body: "Something went wrong while loading this page. Try again, or go back home.",
    retry: "Try again",
    home: "Back home",
  },
} as const;

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const copy = useCopy(COPY);

  return (
    <main
      id="main"
      className="flex min-h-screen flex-1 items-center justify-center bg-paper px-4 py-16"
    >
      <div className="w-full max-w-xl border-[2.5px] border-ink bg-card p-6 text-center shadow-hard-lg sm:p-10">
        <span className="stamp text-brick">SYSTEM STUTTER</span>
        <h1 className="mt-5 font-serif text-3xl font-black leading-tight text-ink sm:text-4xl">
          {copy.title}
        </h1>
        <p className="mt-3 text-sm leading-7 text-ink-muted">{copy.body}</p>
        {error.digest ? (
          <p className="mt-3 inline-flex border-2 border-ink/30 px-2 py-1 font-mono text-[10px] text-ink-muted">
            DIGEST / {error.digest}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">
            {copy.retry}
          </button>
          <LocaleLink href="/" className="btn btn-ghost">
            {copy.home}
          </LocaleLink>
        </div>
      </div>
    </main>
  );
}
