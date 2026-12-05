"use client";

import { useEffect, useRef, useState } from "react";

type GalleryImage = {
  id: string;
  url: string;
};

export function PostGallery({
  title,
  images,
}: {
  title: string;
  images: GalleryImage[];
}) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<number | null>(null);

  const open = viewerIndex !== null;
  const current = viewerIndex !== null ? images[viewerIndex] : null;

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
          index === null ? index : (index + 1) % images.length,
        );
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setViewerIndex((index) =>
          index === null
            ? index
            : (index - 1 + images.length) % images.length,
        );
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      lastFocusedRef.current?.focus();
    };
  }, [open, images.length]);

  function step(delta: number) {
    setViewerIndex((index) =>
      index === null
        ? index
        : (index + delta + images.length) % images.length,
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
    if (Math.abs(delta) > 50) step(delta > 0 ? -1 : 1);
  }

  if (images.length === 0) return null;

  return (
    <>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((image, index) => (
          <li key={image.id}>
            <button
              type="button"
              onClick={() => setViewerIndex(index)}
              aria-label={`查看帖子图片 ${index + 1} 大图`}
              className="relative block aspect-[4/3] w-full overflow-hidden border-2 border-ink bg-card shadow-hard-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt={`${title} 图片 ${index + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      {open && current ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="帖子图片查看"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/95 p-3 sm:p-6"
          onClick={() => setViewerIndex(null)}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={() => setViewerIndex(null)}
            className="absolute right-3 top-3 z-10 inline-flex min-h-11 items-center border-2 border-paper bg-ink px-3 text-sm font-bold text-paper hover:bg-brick sm:right-6 sm:top-6"
          >
            关闭 ×
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              step(-1);
            }}
            aria-label="上一张"
            className="absolute left-2 z-10 inline-flex h-12 w-12 items-center justify-center border-2 border-paper bg-ink text-2xl font-bold text-paper hover:bg-brick sm:left-6"
          >
            ←
          </button>
          <div
            className="max-h-[82vh] max-w-5xl"
            onClick={(event) => event.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.url}
              alt={`${title} 图片 ${viewerIndex + 1}`}
              className="max-h-[82vh] w-auto max-w-full border-2 border-paper object-contain"
            />
          </div>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              step(1);
            }}
            aria-label="下一张"
            className="absolute right-2 z-10 inline-flex h-12 w-12 items-center justify-center border-2 border-paper bg-ink text-2xl font-bold text-paper hover:bg-brick sm:right-6"
          >
            →
          </button>
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 border-2 border-paper bg-ink px-3 py-1 font-mono text-xs font-bold text-paper">
            {viewerIndex + 1} / {images.length}
          </span>
        </div>
      ) : null}
    </>
  );
}
