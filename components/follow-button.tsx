"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LocaleLink } from "@/components/locale-link";
import { trackEvent } from "@/lib/analytics/client";
import { useCopy, useLocale } from "@/lib/i18n/client";
import { withLocalePath } from "@/lib/i18n/config";
import type { FollowTargetType } from "@/lib/follows";

const COPY = {
  "zh-cn": {
    login: "登录后追更",
    save: "追更",
    saved: "已追更",
    pending: "处理中…",
    failed: "操作失败，请稍后再试",
    cancelHint: "点击取消追更",
  },
  "zh-tw": {
    login: "登入後追更",
    save: "追更",
    saved: "已追更",
    pending: "處理中…",
    failed: "操作失敗，請稍後再試",
    cancelHint: "點擊取消追更",
  },
  en: {
    login: "Log in to follow",
    save: "Follow",
    saved: "Following",
    pending: "Working…",
    failed: "Something went wrong. Please try again.",
    cancelHint: "Click to unfollow",
  },
} as const;

export function FollowButton({
  targetType,
  targetKey,
  initialFollowing,
  isLoggedIn,
  loginHref,
  label,
  followingLabel,
}: {
  targetType: FollowTargetType;
  targetKey: string;
  initialFollowing: boolean;
  isLoggedIn: boolean;
  loginHref: string;
  /** 分类、年代页用具体名称区分多个追更按钮。 */
  label?: string;
  followingLabel?: string;
}) {
  const copy = useCopy(COPY);
  const locale = useLocale();
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    if (pending) return;
    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/v1/follows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType,
          targetKey,
          action: following ? "remove" : "add",
        }),
      });
      const payload = await response.json();

      if (response.status === 401) {
        window.location.assign(withLocalePath(locale, loginHref));
        return;
      }

      if (!response.ok) {
        throw new Error(copy.failed);
      }

      setFollowing(Boolean(payload.data.following));
      if (payload.data.following) {
        trackEvent("follow", {
          itemId: targetType === "item" ? targetKey : undefined,
          metadata: { targetType, targetKey },
        });
      }
      router.refresh();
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
        <span aria-hidden="true">＋</span>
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
        aria-pressed={following}
        title={following ? copy.cancelHint : undefined}
        className={`btn ${following ? "btn-ink" : "btn-ghost"}`}
      >
        <span aria-hidden="true">{following ? "✓" : "＋"}</span>
        {pending
          ? copy.pending
          : following
            ? (followingLabel ?? copy.saved)
            : (label ?? copy.save)}
      </button>
      {error ? (
        <span role="alert" className="text-xs font-bold text-brick">
          {error}
        </span>
      ) : null}
    </div>
  );
}
