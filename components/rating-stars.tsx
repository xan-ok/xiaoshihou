"use client";

import Link from "next/link";
import { useState } from "react";

const SCORES = Array.from({ length: 10 }, (_, index) => index + 1);

export function RatingStars({
  itemId,
  initialAverage,
  initialCount,
  initialUserScore,
  isLoggedIn,
  loginHref,
}: {
  itemId: string;
  initialAverage: number;
  initialCount: number;
  initialUserScore: number | null;
  isLoggedIn: boolean;
  loginHref: string;
}) {
  const [average, setAverage] = useState(initialAverage);
  const [count, setCount] = useState(initialCount);
  const [userScore, setUserScore] = useState<number | null>(initialUserScore);
  const [hover, setHover] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selected = userScore ?? 1;
  const preview = hover ?? selected;
  const averageStars = Math.round(average);

  async function submit(score: number) {
    if (pending) return;
    setPending(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch(`/api/v1/items/${itemId}/rating`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error?.message ?? "评分失败");
      }

      setAverage(Number(payload.data.average));
      setCount(Number(payload.data.count));
      setUserScore(Number(payload.data.userScore));
      setMessage("怀旧指数已记录");
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "评分失败，请稍后再试",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      aria-labelledby="rating-title"
      className="mt-6 border-[2.5px] border-ink bg-card p-4 shadow-hard-sm sm:p-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-brick">NOSTALGIA INDEX</p>
          <h2
            id="rating-title"
            className="mt-1 font-serif text-xl font-black text-ink"
          >
            怀旧指数
          </h2>
        </div>
        <div className="text-right">
          <p className="font-serif text-3xl font-black leading-none text-ink">
            {count > 0 ? average.toFixed(1) : "—"}
            <span className="ml-1 font-mono text-xs font-bold text-ink-muted">
              / 10
            </span>
          </p>
          <p className="mt-1 font-mono text-[10px] text-ink-muted">
            {count} 人评分
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span
          className="flex gap-0.5 text-lg leading-none"
          aria-label={
            count > 0 ? `综合评分 ${average.toFixed(1)} 星` : "暂无综合评分"
          }
          role="img"
        >
          {SCORES.map((score) => (
            <span
              key={score}
              aria-hidden="true"
              className={score <= averageStars ? "text-brick" : "text-ink/20"}
            >
              ★
            </span>
          ))}
        </span>
        <span className="font-mono text-[10px] tracking-[0.08em] text-ink-muted">
          共 10 星 · 默认 1 星
        </span>
      </div>

      {isLoggedIn ? (
        <div className="mt-4 border-t-2 border-dashed border-ink/25 pt-4">
          <p className="mb-2 text-xs font-bold text-ink-muted">
            {userScore
              ? `你的评分：${userScore} 星，可点星修改`
              : "点星提交评分，默认 1 星"}
          </p>
          <div
            className="grid grid-cols-5 gap-1 sm:grid-cols-10"
            role="group"
            aria-label="选择怀旧指数星级"
          >
            {SCORES.map((score) => {
              const filled = score <= preview;
              return (
                <button
                  key={score}
                  type="button"
                  onClick={() => submit(score)}
                  onMouseEnter={() => setHover(score)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(score)}
                  onBlur={() => setHover(null)}
                  disabled={pending}
                  aria-label={`评 ${score} 星`}
                  aria-pressed={userScore === score}
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center border-2 border-ink text-xl transition-colors disabled:cursor-wait disabled:opacity-60 ${
                    filled
                      ? "bg-mustard text-ink"
                      : "bg-card text-ink-muted hover:bg-mustard/40 hover:text-ink"
                  }`}
                >
                  <span aria-hidden="true">★</span>
                </button>
              );
            })}
          </div>
          <p aria-live="polite" className="mt-2 min-h-5 text-xs">
            {pending ? (
              <span className="text-ink-muted">提交中…</span>
            ) : error ? (
              <span className="font-bold text-brick">{error}</span>
            ) : message ? (
              <span className="font-bold text-moss">{message}</span>
            ) : null}
          </p>
        </div>
      ) : (
        <p className="mt-4 border-t-2 border-dashed border-ink/25 pt-4 text-sm text-ink-muted">
          <Link
            href={loginHref}
            className="font-bold text-brick underline decoration-2 underline-offset-4"
          >
            登录
          </Link>{" "}
          后可以给这条记忆打星。
        </p>
      )}
    </section>
  );
}
