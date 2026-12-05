"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type MediaImage = {
  id: string;
  url: string;
};

export function ItemMedia({
  title,
  categoryChar,
  coverUrl,
  coverIsAiGenerated = false,
  images,
  yearLabel,
  children,
}: {
  title: string;
  categoryChar: string;
  coverUrl: string | null;
  coverIsAiGenerated?: boolean;
  images: MediaImage[];
  yearLabel: string;
  children: React.ReactNode;
}) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<number | null>(null);

  const media = [
    ...(coverUrl
      ? [{ id: "cover", url: coverUrl, alt: `${title} 主图` }]
      : []),
    ...images.map((image, index) => ({
      ...image,
      alt: `${title} 附属图 ${index + 1}`,
    })),
  ];

  const open = viewerIndex !== null;
  const current = viewerIndex !== null ? media[viewerIndex] : null;
  const galleryOffset = coverUrl ? 1 : 0;

  useEffect(() => {
    if (!open) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setViewerIndex(null);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setViewerIndex((index) =>
          index === null ? index : (index + 1) % media.length,
        );
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setViewerIndex((index) =>
          index === null ? index : (index - 1 + media.length) % media.length,
        );
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      lastFocusedRef.current?.focus();
    };
  }, [open, media.length]);

  function step(delta: number) {
    setViewerIndex((index) =>
      index === null ? index : (index + delta + media.length) % media.length,
    );
  }

  function onTouchStart(event: React.TouchEvent) {
    touchStartRef.current = event.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(event: React.TouchEvent) {
    if (touchStartRef.current === null) return;
    const delta =
      (event.changedTouches[0]?.clientX ?? 0) - touchStartRef.current;
    touchStartRef.current = null;
    if (Math.abs(delta) > 50) {
      step(delta > 0 ? -1 : 1);
    }
  }

  return (
    <>
      <div className="grid gap-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        <div className="relative border-[2.5px] border-ink bg-[linear-gradient(135deg,#f7ebdd,#e5d3b3)] shadow-hard">
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              if (media.length > 0) setViewerIndex(0);
            }}
            aria-label="查看主图大图"
            className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden"
          >
            {coverUrl ? (
              <Image
                src={coverUrl}
                alt={title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="font-serif text-8xl font-black text-brick/60"
              >
                {categoryChar}
              </span>
            )}
          </button>
          <span className="pointer-events-none absolute bottom-0 right-0 border-l-2 border-t-2 border-ink bg-card px-3 py-1 font-mono text-sm font-black">
            {yearLabel}
          </span>
          <span className="pointer-events-none absolute left-3 top-3 border-2 border-ink bg-card px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em]">
            主图 / COVER
          </span>
          {coverIsAiGenerated ? (
            <span className="pointer-events-none absolute right-3 top-3 border-2 border-ink bg-mustard px-2 py-1 font-mono text-[10px] font-black tracking-[0.1em] text-ink">
              AI 生成示意图
            </span>
          ) : null}
          {media.length > 0 ? (
            <span className="pointer-events-none absolute bottom-2 left-3 bg-ink/80 px-2 py-1 font-mono text-[10px] font-bold text-paper">
              点击看大图
            </span>
          ) : null}
        </div>

        {children}
      </div>

      {images.length > 0 ? (
        <section aria-labelledby="gallery-title" className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2
              id="gallery-title"
              className="font-serif text-2xl font-black text-ink sm:text-3xl"
            >
              更多图片
            </h2>
            <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-ink-muted">
              {images.length} 张 · 点击查看大图
            </span>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((image, index) => (
              <li key={image.id}>
                <button
                  type="button"
                  onClick={() => setViewerIndex(index + galleryOffset)}
                  aria-label={`查看附属图 ${index + 1} 大图`}
                  className="relative block aspect-square w-full overflow-hidden border-2 border-ink bg-card shadow-hard-sm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.url}
                    alt={`${title} 附属图 ${index + 1}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {open && current ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/95 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="图片查看"
          onMouseDown={() => setViewerIndex(null)}
        >
          <div
            className="flex max-h-full w-full max-w-5xl flex-col"
            onMouseDown={(event) => event.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <div className="flex items-center justify-between gap-3 border-2 border-paper/30 bg-ink px-3 py-2 text-paper">
              <span className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold tracking-[0.12em] text-paper/80">
                {viewerIndex! + 1} / {media.length}
                {coverIsAiGenerated && viewerIndex === 0 ? (
                  <span className="border border-mustard px-1.5 py-0.5 text-[10px] font-black tracking-[0.08em] text-mustard">
                    AI 生成示意图
                  </span>
                ) : null}
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setViewerIndex(null)}
                className="inline-flex min-h-11 items-center border-2 border-paper/50 px-3 text-sm font-bold text-paper transition-colors hover:border-mustard hover:text-mustard"
              >
                关闭 ×
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-hidden border-x-2 border-paper/30 bg-ink">
              {media.length > 1 ? (
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="上一张"
                  className="absolute left-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border-2 border-ink bg-card text-xl font-black text-ink shadow-hard-sm transition-colors hover:bg-mustard"
                >
                  ←
                </button>
              ) : null}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.url}
                alt={current.alt}
                className="max-h-[72vh] w-auto max-w-full object-contain"
              />

              {media.length > 1 ? (
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="下一张"
                  className="absolute right-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border-2 border-ink bg-card text-xl font-black text-ink shadow-hard-sm transition-colors hover:bg-mustard"
                >
                  →
                </button>
              ) : null}
            </div>

            <p className="border-2 border-t-0 border-paper/30 bg-ink px-3 py-2 text-center font-mono text-[10px] tracking-[0.1em] text-paper/70">
              ← → 切换 · Esc 关闭 · 手机左右滑动
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
