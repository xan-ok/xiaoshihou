"use client";

import Link from "next/link";
import { useState } from "react";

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
        throw new Error(payload?.error?.message ?? "操作失败");
      }

      setFavorited(Boolean(payload.data.favorited));
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "操作失败，请稍后再试",
      );
    } finally {
      setPending(false);
    }
  }

  if (!isLoggedIn) {
    return (
      <Link href={loginHref} className="btn btn-ghost">
        <span aria-hidden="true">☆</span>
        登录后收进旧藏
      </Link>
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
        {pending ? "处理中…" : favorited ? "已收进旧藏" : "收进旧藏"}
      </button>
      {error ? (
        <span role="alert" className="text-xs font-bold text-brick">
          {error}
        </span>
      ) : null}
    </div>
  );
}
