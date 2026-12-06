"use client";

import { LocaleLink } from "@/components/locale-link";
import { trackEvent } from "@/lib/analytics/client";
import { useCopy } from "@/lib/i18n/client";
import { useState } from "react";

const COPY = {
  "zh-cn": {
    login: "登录后收进旧藏",
    pending: "处理中…",
    saved: "已收进旧藏",
    save: "收进旧藏",
    failed: "操作失败，请稍后再试",
  },
  "zh-tw": {
    login: "登入後收進舊藏",
    pending: "處理中…",
    saved: "已收進舊藏",
    save: "收進舊藏",
    failed: "操作失敗，請稍後再試",
  },
  en: {
    login: "Log in to save",
    pending: "Saving…",
    saved: "Saved",
    save: "Save to collection",
    failed: "Something went wrong. Please try again.",
  },
} as const;

export function FavoriteButton({
  itemId,
  initialFavorited,
  isLoggedIn,
  loginHref,
}: {
  itemId: string;
  initialFavorited: boolean;
  isLoggedIn: boolean;
  loginHref: string;
}) {
  const copy = useCopy(COPY);
  const [favorited, setFavorited] = useState(initialFavorited);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    if (pending) return;
    setPending(true);
    setError(null);

    try {
      const response = await fetch(`/api/v1/items/${itemId}/favorite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: favorited ? "remove" : "add" }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(copy.failed);
      }

      setFavorited(Boolean(payload.data.favorited));
      if (payload.data.favorited) {
        trackEvent("favorite", { itemId });
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : copy.failed,
      );
    } finally {
      setPending(false);
    }
  }

  if (!isLoggedIn) {
    return (
      <LocaleLink href={loginHref} className="btn btn-ghost">
        <span aria-hidden="true">☆</span>
        {copy.login}
      </LocaleLink>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={favorited}
        className={`btn ${favorited ? "btn-ink" : "btn-primary"}`}
      >
        <span aria-hidden="true">{favorited ? "★" : "☆"}</span>
        {pending ? copy.pending : favorited ? copy.saved : copy.save}
      </button>
      {error ? (
        <span role="alert" className="text-xs font-bold text-brick">
          {error}
        </span>
      ) : null}
    </div>
  );
}
