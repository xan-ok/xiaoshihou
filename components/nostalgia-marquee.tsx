"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LocaleLink } from "@/components/locale-link";
import {
  CATEGORY_MAP,
  categoryChar,
  categoryLabel,
} from "@/lib/categories";
import { useCopy, useLocale } from "@/lib/i18n/client";
import type { RatedItemListItem } from "@/lib/items";
import { regionLabel } from "@/lib/regions";

const COPY = {
  "zh-cn": {
    regionAria: "按怀旧指数排序的物品，可左右拖动",
    hint: "按怀旧指数排序 · 可左右拖动 · 悬停暂停",
    shortHint: "可左右拖动 · 悬停暂停",
    pause: "暂停滚动",
    resume: "继续滚动",
    noRating: "待评分",
    rating: "怀旧指数 {score} 分，{count} 人评分",
    ratingShort: "{count} 人",
  },
  "zh-tw": {
    regionAria: "依懷舊指數排序的物品，可左右拖動",
    hint: "依懷舊指數排序 · 可左右拖動 · 懸停暫停",
    shortHint: "可左右拖動 · 懸停暫停",
    pause: "暫停捲動",
    resume: "繼續捲動",
    noRating: "待評分",
    rating: "懷舊指數 {score} 分，{count} 人評分",
    ratingShort: "{count} 人",
  },
  en: {
    regionAria: "Objects sorted by nostalgia index; drag left or right",
    hint: "Sorted by nostalgia index · drag to browse · hover to pause",
    shortHint: "Drag · hover to pause",
    pause: "Pause scrolling",
    resume: "Resume scrolling",
    noRating: "Unrated",
    rating: "Nostalgia index {score}, {count} ratings",
    ratingShort: "{count}",
  },
} as const;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia(MOTION_QUERY).matches;
}

export function NostalgiaMarquee({ items }: { items: RatedItemListItem[] }) {
  const locale = useLocale();
  const copy = useCopy(COPY);
  const viewportRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const halfRef = useRef(0);
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const manualPausedRef = useRef(false);
  const holdUntilRef = useRef(0);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startLeft: 0,
    moved: 0,
  });
  const draggedRef = useRef(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );

  useEffect(() => {
    manualPausedRef.current = manualPaused;
  }, [manualPaused]);

  useEffect(() => {
    const element = copyRef.current;
    if (!element) return;

    const measure = () => {
      halfRef.current = element.offsetWidth;
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [items.length]);

  useEffect(() => {
    if (reduced) return;

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const delta = Math.min(64, now - last);
      last = now;
      const element = viewportRef.current;

      if (
        element &&
        !manualPausedRef.current &&
        !hoverRef.current &&
        !focusRef.current &&
        now > holdUntilRef.current &&
        document.visibilityState === "visible"
      ) {
        element.scrollLeft += delta * 0.035;
        const half = halfRef.current;
        if (half > 0 && element.scrollLeft >= half) {
          element.scrollLeft -= half;
        }
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, items.length]);

  function hold(ms: number) {
    holdUntilRef.current = performance.now() + ms;
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    hold(2200);
    if (event.pointerType !== "mouse" || event.button !== 0) return;

    dragRef.current = {
      active: true,
      startX: event.clientX,
      startLeft: event.currentTarget.scrollLeft,
      moved: 0,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag.active) return;
    const dx = event.clientX - drag.startX;
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    event.currentTarget.scrollLeft = drag.startLeft - dx;
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag.active) return;
    if (drag.moved > 5) {
      draggedRef.current = true;
      window.setTimeout(() => {
        draggedRef.current = false;
      }, 320);
    }
    drag.active = false;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function renderCards(clone: boolean) {
    return items.map((item, index) => {
      const tone = CATEGORY_MAP[item.category].tone;

      return (
        <LocaleLink
          key={`${clone ? "clone" : "item"}-${item.id}`}
          href={`/item/${item.id}`}
          tabIndex={clone ? -1 : undefined}
          aria-hidden={clone || undefined}
          className="group w-[190px] shrink-0 border-[2.5px] border-ink bg-card shadow-hard-sm transition-transform duration-200 hover:-translate-y-1 hover:shadow-hard sm:w-[220px]"
        >
          <div className="relative aspect-[4/3] overflow-hidden border-b-[2.5px] border-ink bg-[linear-gradient(135deg,#f7ebdd,#e5d3b3)]">
            {item.coverImageUrl ? (
              <Image
                src={item.coverImageUrl}
                alt=""
                fill
                sizes="(max-width: 640px) 190px, 220px"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center font-serif text-5xl font-black text-brick/60">
                {categoryChar(item.category, locale)}
              </span>
            )}

            <span
              className={`absolute left-2 top-2 border-2 border-ink px-1.5 py-0.5 text-[10px] font-bold ${tone}`}
            >
              {categoryLabel(item.category, locale)}
            </span>

            <span
              title={
                item.ratingCount > 0
                  ? format(copy.rating, {
                      score: item.ratingAverage.toFixed(1),
                      count: item.ratingCount,
                    })
                  : copy.noRating
              }
              className="absolute right-2 top-2 border-2 border-ink bg-mustard px-1.5 py-0.5 font-mono text-[10px] font-black text-ink"
            >
              {item.ratingCount > 0
                ? `★ ${item.ratingAverage.toFixed(1)}`
                : copy.noRating}
            </span>

            {typeof index === "number" ? (
              <span className="absolute bottom-0 left-0 border-r-2 border-t-2 border-ink bg-card px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink-muted">
                NO.{String(index + 1).padStart(2, "0")}
              </span>
            ) : null}
            <span className="absolute bottom-0 right-0 border-l-2 border-t-2 border-ink bg-card px-2 py-0.5 font-mono text-[10px] font-bold text-ink">
              {item.yearStart === item.yearEnd
                ? item.yearStart
                : `${item.yearStart}–${item.yearEnd}`}
            </span>
          </div>

          <div className="p-3">
            <h3 className="truncate font-serif text-base font-black text-ink transition-colors group-hover:text-brick">
              {item.title}
            </h3>
            <p className="mt-1 flex items-center justify-between gap-2 font-mono text-[9px] font-bold tracking-[0.08em] text-ink-muted">
              <span className="truncate">{regionLabel(item.region, locale)}</span>
              {item.ratingCount > 0 ? (
                <span className="shrink-0">
                  {format(copy.ratingShort, { count: item.ratingCount })}
                </span>
              ) : null}
            </p>
          </div>
        </LocaleLink>
      );
    });
  }

  if (items.length === 0) return null;

  return (
    <div className="relative">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[9px] font-bold tracking-[0.14em] text-ink-muted">
          <span className="sm:hidden">{copy.shortHint}</span>
          <span className="hidden sm:inline">{copy.hint}</span>
        </p>
        {!reduced ? (
          <button
            type="button"
            aria-pressed={manualPaused}
            onClick={() => setManualPaused((value) => !value)}
            className="inline-flex min-h-9 items-center border-2 border-ink bg-card px-2 font-mono text-[9px] font-bold tracking-[0.08em] text-ink-muted transition-colors hover:bg-mustard hover:text-ink"
          >
            {manualPaused ? copy.resume : copy.pause}
          </button>
        ) : null}
      </div>

      <div
        ref={viewportRef}
        role="region"
        aria-label={copy.regionAria}
        tabIndex={0}
        onPointerEnter={() => {
          hoverRef.current = true;
        }}
        onPointerLeave={() => {
          hoverRef.current = false;
        }}
        onFocusCapture={() => {
          focusRef.current = true;
        }}
        onBlurCapture={() => {
          focusRef.current = false;
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onWheel={() => hold(1500)}
        onTouchStart={() => hold(2500)}
        onClickCapture={(event) => {
          if (draggedRef.current) {
            event.preventDefault();
            event.stopPropagation();
            draggedRef.current = false;
          }
        }}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          const element = event.currentTarget;
          if (event.key === "ArrowRight") {
            event.preventDefault();
            element.scrollBy({ left: 240, behavior: "smooth" });
            hold(1500);
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            element.scrollBy({ left: -240, behavior: "smooth" });
            hold(1500);
          } else if (event.key === "Home") {
            event.preventDefault();
            element.scrollTo({ left: 0, behavior: "smooth" });
          }
        }}
        className={`marquee-scroll overflow-x-auto pb-2 pt-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick ${
          dragging ? "cursor-grabbing select-none" : "cursor-grab"
        }`}
      >
        <div className="flex w-max">
          <div ref={copyRef} className="flex shrink-0 gap-3 pr-3">
            {renderCards(false)}
          </div>
          <div aria-hidden="true" className="flex shrink-0 gap-3 pr-3">
            {renderCards(true)}
          </div>
        </div>
      </div>
    </div>
  );
}
