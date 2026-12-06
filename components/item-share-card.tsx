"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  categoryChar,
  categoryLabel,
  type CategoryKey,
} from "@/lib/categories";
import { trackEvent } from "@/lib/analytics/client";
import { useCopy, useLocale } from "@/lib/i18n/client";
import { regionLabel, type RegionKey } from "@/lib/regions";
import { renderShareCard, type ShareCardAsset } from "@/lib/share-card";
import {
  pickShareLine,
  sharePeriodLabel,
} from "@/lib/share-copy";

const COPY = {
  "zh-cn": {
    trigger: "分享",
    dialogTitle: "分享这张卡片",
    close: "关闭",
    hint: "卡片包含主图、名称、地区年代、站点标识与二维码；二维码指向本条目带 UTM 的正式地址。",
    previewAlt: "{title} 分享卡片预览",
    generating: "正在生成卡片…",
    generatingHint: "首次生成需要加载主图与二维码，请稍候。",
    error: "卡片生成失败，请重试。",
    retry: "重新生成",
    share: "系统分享",
    download: "下载 PNG",
    copyLink: "复制链接",
    copied: "已复制",
    linkLabel: "条目链接（含 UTM）",
    shareTitle: "小时候 · {title}",
    shareText: "{line}\n{url}",
    shared: "已调起系统分享。",
    shareCancelled: "已取消分享。",
    shareFailed: "系统分享未完成，可以改用下载。",
    downloadFallback: "当前浏览器不支持带文件的系统分享，已为你下载 PNG。",
    downloading: "卡片已开始下载。",
    downloadFailed: "下载失败，请重试。",
    copyOk: "链接已复制，可直接粘贴发送。",
    copyFail: "复制失败，请手动选择链接复制。",
  },
  "zh-tw": {
    trigger: "分享",
    dialogTitle: "分享這張卡片",
    close: "關閉",
    hint: "卡片包含主圖、名稱、地區年代、站點標識與 QR Code；QR Code 指向此條目帶 UTM 的正式位址。",
    previewAlt: "{title} 分享卡片預覽",
    generating: "正在生成卡片…",
    generatingHint: "首次生成需要載入主圖與 QR Code，請稍候。",
    error: "卡片生成失敗，請重試。",
    retry: "重新生成",
    share: "系統分享",
    download: "下載 PNG",
    copyLink: "複製連結",
    copied: "已複製",
    linkLabel: "條目連結（含 UTM）",
    shareTitle: "小時候 · {title}",
    shareText: "{line}\n{url}",
    shared: "已開啟系統分享。",
    shareCancelled: "已取消分享。",
    shareFailed: "系統分享未完成，可以改用下載。",
    downloadFallback: "目前瀏覽器不支援帶檔案的系統分享，已為你下載 PNG。",
    downloading: "卡片已開始下載。",
    downloadFailed: "下載失敗，請重試。",
    copyOk: "連結已複製，可直接貼上傳送。",
    copyFail: "複製失敗，請手動選取連結複製。",
  },
  en: {
    trigger: "Share",
    dialogTitle: "Share this card",
    close: "Close",
    hint: "The card includes the cover image, name, region and period, site mark, and a QR code pointing to this entry's canonical URL with UTM parameters.",
    previewAlt: "{title} share card preview",
    generating: "Generating card…",
    generatingHint: "The first render loads the cover image and QR code.",
    error: "Could not generate the card. Please try again.",
    retry: "Try again",
    share: "Share",
    download: "Download PNG",
    copyLink: "Copy link",
    copied: "Copied",
    linkLabel: "Entry link (with UTM)",
    shareTitle: "Childhood · {title}",
    shareText: "{line}\n{url}",
    shared: "System share sheet opened.",
    shareCancelled: "Share cancelled.",
    shareFailed: "System share did not finish. You can download the PNG instead.",
    downloadFallback:
      "This browser cannot share files, so the PNG was downloaded instead.",
    downloading: "Your card is downloading.",
    downloadFailed: "Download failed. Please try again.",
    copyOk: "Link copied. Paste it anywhere.",
    copyFail: "Copy failed. Please select and copy the link manually.",
  },
} as const;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function fallbackCopy(text: string) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("copy failed");
}

export function ItemShareCard({
  itemId,
  title,
  category,
  region,
  yearStart,
  yearEnd,
  coverUrl,
  coverIsAiGenerated,
}: {
  itemId: string;
  title: string;
  category: CategoryKey;
  region: RegionKey;
  yearStart: number;
  yearEnd: number;
  coverUrl: string | null;
  coverIsAiGenerated: boolean;
}) {
  const locale = useLocale();
  const copy = useCopy(COPY);
  const [open, setOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [asset, setAsset] = useState<ShareCardAsset | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const generationRef = useRef(0);

  const categoryText = categoryLabel(category, locale);
  const regionText = regionLabel(region, locale);
  const periodText = sharePeriodLabel(yearStart, locale);
  const yearLabel =
    yearStart === yearEnd ? `${yearStart}` : `${yearStart}–${yearEnd}`;
  const line = useMemo(
    () => pickShareLine(locale, category, yearStart, itemId),
    [locale, category, yearStart, itemId],
  );

  const generate = useCallback(
    async (url: string) => {
      const token = generationRef.current + 1;
      generationRef.current = token;
      setStatus("loading");
      setAsset(null);
      setNote(null);
      setCopied(false);

      try {
        const result = await renderShareCard({
          id: itemId,
          title,
          category,
          categoryLabel: categoryText,
          categoryChar: categoryChar(category, locale),
          regionLabel: regionText,
          periodLabel: periodText,
          yearLabel,
          coverUrl,
          coverIsAiGenerated,
          line,
          locale,
          url,
        });
        if (generationRef.current !== token) return;
        const objectUrl = URL.createObjectURL(result.blob);
        setAsset(result);
        setPreviewUrl(objectUrl);
        setStatus("ready");
      } catch {
        if (generationRef.current !== token) return;
        setStatus("error");
      }
    },
    [
      itemId,
      title,
      category,
      categoryText,
      locale,
      regionText,
      periodText,
      yearLabel,
      coverUrl,
      coverIsAiGenerated,
      line,
    ],
  );

  function openDialog() {
    const url = new URL(`/${locale}/item/${itemId}`, window.location.origin);
    url.searchParams.set("utm_source", "share_card");
    url.searchParams.set("utm_medium", "social");
    url.searchParams.set("utm_campaign", "item_share");
    url.searchParams.set("utm_content", `card_${category}`);
    const nextUrl = url.toString();

    setShareUrl(nextUrl);
    setOpen(true);
    trackEvent("share_card", { itemId, metadata: { action: "open" } });
    void generate(nextUrl);
  }

  useEffect(() => {
    return () => {
      generationRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    if (!open) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDialog();
        return;
      }
      if (event.key !== "Tab") return;

      const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      lastFocusedRef.current?.focus();
    };
  }, [open]);

  const download = useCallback(() => {
    if (!asset) return;
    const objectUrl = URL.createObjectURL(asset.blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = asset.fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
  }, [asset]);

  async function handleDownload() {
    if (!asset) return;
    download();
    trackEvent("share_card", { itemId, metadata: { action: "download" } });
    setNote(copy.downloading);
  }

  async function handleShare() {
    if (!asset) return;
    const file = new File([asset.blob], asset.fileName, {
      type: "image/png",
    });

    let canShareFile = false;
    try {
      canShareFile = Boolean(
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] }),
      );
    } catch {
      canShareFile = false;
    }

    if (!canShareFile) {
      download();
      trackEvent("share_card", { itemId, metadata: { action: "download" } });
      setNote(copy.downloadFallback);
      return;
    }

    try {
      await navigator.share({
        files: [file],
        title: format(copy.shareTitle, { title }),
        text: format(copy.shareText, { line, url: shareUrl }),
      });
      trackEvent("share_card", { itemId, metadata: { action: "share" } });
      setNote(copy.shared);
    } catch (shareError) {
      if (
        shareError instanceof DOMException &&
        shareError.name === "AbortError"
      ) {
        setNote(copy.shareCancelled);
      } else {
        setNote(copy.shareFailed);
      }
    }
  }

  async function handleCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(shareUrl);
        } catch {
          fallbackCopy(shareUrl);
        }
      } else {
        fallbackCopy(shareUrl);
      }
      setCopied(true);
      setNote(copy.copyOk);
      trackEvent("share_card", { itemId, metadata: { action: "copy" } });
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setNote(copy.copyFail);
    }
  }

  function closeDialog() {
    generationRef.current += 1;
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-haspopup="dialog"
        className="btn btn-ghost"
        data-share-open
      >
        <span aria-hidden="true" className="text-base leading-none">
          ↗
        </span>
        {copy.trigger}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[120] overflow-y-auto bg-ink/95 p-3 sm:p-6"
          onMouseDown={closeDialog}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-card-title"
            aria-describedby="share-card-hint"
            onMouseDown={(event) => event.stopPropagation()}
            data-share-dialog
            className="mx-auto my-2 w-full max-w-5xl border-[3px] border-ink bg-paper shadow-hard-lg sm:my-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-ink bg-card px-4 py-3 sm:px-5">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-brick">
                  SHARE CARD / 卡片
                </p>
                <h2
                  id="share-card-title"
                  className="mt-1 font-serif text-xl font-black text-ink sm:text-2xl"
                >
                  {copy.dialogTitle}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={closeDialog}
                className="inline-flex min-h-11 min-w-11 items-center justify-center border-2 border-ink bg-card px-3 text-sm font-bold text-ink shadow-hard-sm transition-colors hover:bg-mustard"
                data-share-close
              >
                {copy.close} ×
              </button>
            </div>

            <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_300px] md:items-start">
              <div>
                <p
                  id="share-card-hint"
                  className="mb-3 border-l-[3px] border-mustard pl-3 text-xs leading-5 text-ink-muted"
                >
                  {copy.hint}
                </p>
                <div className="flex min-h-[280px] items-center justify-center border-[2.5px] border-ink bg-paper-deep p-3 shadow-hard-sm sm:min-h-[360px]">
                  {status === "loading" ? (
                    <div className="w-full max-w-[300px]">
                      <div className="skeleton-bar aspect-[3/4] w-full border-2 border-ink/30" />
                      <p className="mt-3 text-center text-sm font-bold text-ink">
                        {copy.generating}
                      </p>
                      <p className="mt-1 text-center text-xs text-ink-muted">
                        {copy.generatingHint}
                      </p>
                    </div>
                  ) : null}

                  {status === "error" ? (
                    <div className="w-full max-w-sm text-center">
                      <p role="alert" className="notice notice-danger">
                        {copy.error}
                      </p>
                      <button
                        type="button"
                        onClick={() => void generate(shareUrl)}
                        className="btn btn-primary mt-3"
                      >
                        {copy.retry}
                      </button>
                    </div>
                  ) : null}

                  {status === "ready" && previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt={format(copy.previewAlt, { title })}
                      className="max-h-[52vh] w-auto max-w-full border-2 border-ink bg-card object-contain sm:max-h-[62vh]"
                      data-share-preview
                    />
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  disabled={status !== "ready"}
                  className="btn btn-primary w-full"
                  data-share-native
                >
                  {copy.share}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={status !== "ready"}
                  className="btn btn-ghost w-full"
                  data-share-download
                >
                  {copy.download}
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!shareUrl}
                  className="btn btn-ghost w-full"
                  data-share-copy
                >
                  {copied ? copy.copied : copy.copyLink}
                </button>

                <label className="mt-2 block">
                  <span className="field-label">{copy.linkLabel}</span>
                  <input
                    readOnly
                    value={shareUrl}
                    onFocus={(event) => event.currentTarget.select()}
                    className="field font-mono text-[11px]"
                    data-share-url
                  />
                </label>

                {note ? (
                  <p
                    role="status"
                    className="notice notice-muted text-xs leading-5"
                    data-share-note
                  >
                    {note}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
