"use client";

import { LocaleLink } from "@/components/locale-link";
import { useCopy } from "@/lib/i18n/client";
import { useState } from "react";

const COPY = {
  "zh-cn": {
    loginLike: "登录后说「我也记得」",
    loginFavorite: "登录后收进旧藏",
    pending: "处理中…",
    liked: "已记得",
    like: "我也记得",
    favorited: "已收进旧藏",
    favorite: "收进旧藏",
    failed: "操作失败，请稍后再试",
  },
  "zh-tw": {
    loginLike: "登入後說「我也記得」",
    loginFavorite: "登入後收進舊藏",
    pending: "處理中…",
    liked: "已記得",
    like: "我也記得",
    favorited: "已收進舊藏",
    favorite: "收進舊藏",
    failed: "操作失敗，請稍後再試",
  },
  en: {
    loginLike: "Log in to say “I remember”",
    loginFavorite: "Log in to save",
    pending: "Working…",
    liked: "Remembered",
    like: "I remember",
    favorited: "Saved",
    favorite: "Save to collection",
    failed: "Something went wrong. Please try again.",
  },
} as const;

export function PostActions({
  postId,
  initialLiked,
  initialFavorited,
  initialLikeCount,
  initialFavoriteCount,
  isLoggedIn,
  loginHref,
}: {
  postId: string;
  initialLiked: boolean;
  initialFavorited: boolean;
  initialLikeCount: number;
  initialFavoriteCount: number;
  isLoggedIn: boolean;
  loginHref: string;
}) {
  const copy = useCopy(COPY);
  const [liked, setLiked] = useState(initialLiked);
  const [favorited, setFavorited] = useState(initialFavorited);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [favoriteCount, setFavoriteCount] = useState(initialFavoriteCount);
  const [pending, setPending] = useState<"like" | "favorite" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggle(kind: "like" | "favorite") {
    if (pending) return;
    setPending(kind);
    setError(null);

    const active = kind === "like" ? liked : favorited;
    const action = active ? "remove" : "add";

    try {
      const response = await fetch(
        `/api/v1/posts/${postId}/${kind === "like" ? "like" : "favorite"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        },
      );
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error?.message ?? copy.failed);
      }

      if (kind === "like") {
        setLiked(Boolean(payload.data.liked));
        setLikeCount(Number(payload.data.likeCount ?? likeCount));
      } else {
        setFavorited(Boolean(payload.data.favorited));
        setFavoriteCount(
          Number(payload.data.favoriteCount ?? favoriteCount),
        );
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : copy.failed,
      );
    } finally {
      setPending(null);
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <LocaleLink href={loginHref} className="btn btn-primary">
          {copy.loginLike}
        </LocaleLink>
        <LocaleLink href={loginHref} className="btn btn-ghost">
          {copy.loginFavorite}
        </LocaleLink>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => toggle("like")}
          disabled={pending !== null}
          aria-pressed={liked}
          className={`btn ${liked ? "btn-ink" : "btn-primary"}`}
        >
          <span aria-hidden="true">{liked ? "♥" : "♡"}</span>
          {pending === "like" ? copy.pending : liked ? copy.liked : copy.like}
          <span className="font-mono text-xs opacity-80">{likeCount}</span>
        </button>
        <button
          type="button"
          onClick={() => toggle("favorite")}
          disabled={pending !== null}
          aria-pressed={favorited}
          className={`btn ${favorited ? "btn-ink" : "btn-ghost"}`}
        >
          <span aria-hidden="true">{favorited ? "★" : "☆"}</span>
          {pending === "favorite"
            ? copy.pending
            : favorited
              ? copy.favorited
              : copy.favorite}
          <span className="font-mono text-xs opacity-80">{favoriteCount}</span>
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-xs font-bold text-brick">
          {error}
        </p>
      ) : null}
    </div>
  );
}
