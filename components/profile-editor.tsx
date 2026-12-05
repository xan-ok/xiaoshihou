"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getDecadeTag } from "@/lib/user-badges";
import { useCopy, useLocale } from "@/lib/i18n/client";
import { translateApiMessage } from "@/lib/i18n/api";

const MAX_BIO_LENGTH = 500;
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const COPY = {
  "zh-cn": {
    stamp: "MEMBER FILE",
    roleAdmin: "管理员",
    roleUser: "普通用户",
    registered: "注册于小时候",
    change: "更换",
    changeAvatar: "更换头像",
    clickHint: "点击头像更换",
    avatarAlt: "{name} 的头像",
    fallbackAvatar: "小",
    onlyTypes: "仅支持 jpg、png、webp 图片",
    tooLarge: "图片不能超过 5MB",
    readFailed: "图片读取失败，请换一张试试",
    cropperUnsupported: "浏览器不支持图片裁剪",
    processFailed: "图片处理失败，请重试",
    uploadFailed: "头像上传失败，请重试",
    updated: "头像已更新",
    dialogTitle: "更换头像",
    dialogDesc: "拖动图片调整位置，滑动缩放，圆形区域为最终头像。",
    close: "关闭",
    pendingAvatarAlt: "待裁剪的头像",
    zoom: "缩放",
    pickHint: "选择一张 jpg、png 或 webp 图片，最大 5MB。",
    chooseImage: "选择图片",
    reselect: "重新选择图片",
    cancel: "取消",
    uploading: "上传中…",
    confirm: "确认上传",
    birthdayLabel: "生日 / BIRTHDAY",
    birthdayHint: "只取出生年份生成年代标签，具体生日不会公开。",
    editBirthday: "修改生日",
    addBirthday: "填写生日",
    decade: "年代 · {label}",
    noBirthday: "还没有填写生日，填写后会生成专属年代标签。",
    birthdayField: "出生日期",
    decadePreview: "将生成年代标签「{label}」：{note}。",
    decadePreviewEmpty: "选择出生日期后，会按出生年份生成年代标签。",
    saveBirthday: "保存生日",
    saving: "保存中…",
    birthdaySaved: "生日已保存，年代标签已更新",
    birthdaySaveFailed: "生日保存失败，请重试",
    bioLabel: "个人介绍 / BIO",
    edit: "编辑",
    addBio: "添加介绍",
    emptyBio: "还没有个人介绍，写几句吧。",
    bioAria: "个人介绍",
    bioPlaceholder: "介绍一下你和这些老物件的故事……",
    bioHint: "支持换行，⌘/Ctrl + Enter 保存，Esc 取消",
    save: "保存",
    bioSaved: "个人介绍已保存",
    saveFailed: "保存失败，请重试",
    discardConfirm: "有未保存的修改，确定放弃吗？",
  },
  "zh-tw": {
    stamp: "MEMBER FILE",
    roleAdmin: "管理員",
    roleUser: "一般使用者",
    registered: "註冊於小時候",
    change: "更換",
    changeAvatar: "更換頭像",
    clickHint: "點擊頭像更換",
    avatarAlt: "{name} 的頭像",
    fallbackAvatar: "小",
    onlyTypes: "僅支援 jpg、png、webp 圖片",
    tooLarge: "圖片不能超過 5MB",
    readFailed: "圖片讀取失敗，請換一張試試",
    cropperUnsupported: "瀏覽器不支援圖片裁剪",
    processFailed: "圖片處理失敗，請重試",
    uploadFailed: "頭像上傳失敗，請重試",
    updated: "頭像已更新",
    dialogTitle: "更換頭像",
    dialogDesc: "拖曳圖片調整位置，滑動縮放，圓形區域為最終頭像。",
    close: "關閉",
    pendingAvatarAlt: "待裁剪的頭像",
    zoom: "縮放",
    pickHint: "選擇一張 jpg、png 或 webp 圖片，最大 5MB。",
    chooseImage: "選擇圖片",
    reselect: "重新選擇圖片",
    cancel: "取消",
    uploading: "上傳中…",
    confirm: "確認上傳",
    birthdayLabel: "生日 / BIRTHDAY",
    birthdayHint: "只取出生年份產生年代標籤，具體生日不會公開。",
    editBirthday: "修改生日",
    addBirthday: "填寫生日",
    decade: "年代 · {label}",
    noBirthday: "還沒有填寫生日，填寫後會產生專屬年代標籤。",
    birthdayField: "出生日期",
    decadePreview: "將產生年代標籤「{label}」：{note}。",
    decadePreviewEmpty: "選擇出生日期後，會依出生年份產生年代標籤。",
    saveBirthday: "儲存生日",
    saving: "儲存中…",
    birthdaySaved: "生日已儲存，年代標籤已更新",
    birthdaySaveFailed: "生日儲存失敗，請重試",
    bioLabel: "個人介紹 / BIO",
    edit: "編輯",
    addBio: "新增介紹",
    emptyBio: "還沒有個人介紹，寫幾句吧。",
    bioAria: "個人介紹",
    bioPlaceholder: "介紹一下你和這些老物件的回憶……",
    bioHint: "支援換行，⌘/Ctrl + Enter 儲存，Esc 取消",
    save: "儲存",
    bioSaved: "個人介紹已儲存",
    saveFailed: "儲存失敗，請重試",
    discardConfirm: "有尚未儲存的修改，確定要放棄嗎？",
  },
  en: {
    stamp: "MEMBER FILE",
    roleAdmin: "Admin",
    roleUser: "Member",
    registered: "Registered at Childhood",
    change: "Change",
    changeAvatar: "Change avatar",
    clickHint: "Tap the avatar to change",
    avatarAlt: "{name}'s avatar",
    fallbackAvatar: "?",
    onlyTypes: "Only JPG, PNG, or WebP images are supported",
    tooLarge: "Image must be 5MB or smaller",
    readFailed: "Could not read the image. Try another one.",
    cropperUnsupported: "This browser cannot crop images",
    processFailed: "Could not process the image. Please try again.",
    uploadFailed: "Avatar upload failed. Please try again.",
    updated: "Avatar updated",
    dialogTitle: "Change avatar",
    dialogDesc:
      "Drag to reposition and zoom; the circle is the final avatar.",
    close: "Close",
    pendingAvatarAlt: "Avatar to crop",
    zoom: "Zoom",
    pickHint: "Choose a JPG, PNG, or WebP image, up to 5MB.",
    chooseImage: "Choose image",
    reselect: "Choose another image",
    cancel: "Cancel",
    uploading: "Uploading…",
    confirm: "Upload",
    birthdayLabel: "BIRTHDAY",
    birthdayHint:
      "Only the birth year is used for the decade badge; the exact date is never shown.",
    editBirthday: "Edit birthday",
    addBirthday: "Add birthday",
    decade: "Decade · {label}",
    noBirthday: "No birthday yet. Add one to get your decade badge.",
    birthdayField: "Date of birth",
    decadePreview: "This creates the decade badge “{label}”: {note}.",
    decadePreviewEmpty:
      "Pick your birth date and we will create a decade badge from the year.",
    saveBirthday: "Save birthday",
    saving: "Saving…",
    birthdaySaved: "Birthday saved. Your decade badge is updated.",
    birthdaySaveFailed: "Could not save your birthday. Please try again.",
    bioLabel: "BIO",
    edit: "Edit",
    addBio: "Add bio",
    emptyBio: "No bio yet. Write a few lines.",
    bioAria: "Bio",
    bioPlaceholder: "Tell us about you and these old objects…",
    bioHint: "Line breaks allowed. ⌘/Ctrl + Enter to save, Esc to cancel.",
    save: "Save",
    bioSaved: "Bio saved",
    saveFailed: "Could not save. Please try again.",
    discardConfirm: "You have unsaved changes. Discard them?",
  },
} as const;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

type ProfileEditorProps = {
  username: string;
  role: string;
  initialBio: string;
  initialAvatarUrl: string | null;
  initialBirthday: string | null;
};

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-brick";

export function ProfileEditor({
  username,
  role,
  initialBio,
  initialAvatarUrl,
  initialBirthday,
}: ProfileEditorProps) {
  const copy = useCopy(COPY);

  return (
    <section className="border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-7">
      <div className="flex flex-wrap items-center gap-4 sm:gap-5">
        <AvatarEditor
          username={username}
          initialAvatarUrl={initialAvatarUrl}
        />
        <div className="min-w-0">
          <span className="stamp text-ink-muted">{copy.stamp}</span>
          <h1 className="mt-2 truncate font-serif text-2xl font-black text-ink sm:text-3xl">
            {username}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {role === "admin" ? copy.roleAdmin : copy.roleUser} ·{" "}
            {copy.registered}
          </p>
        </div>
      </div>

      <div className="mt-5 border-t-2 border-ink pt-5">
        <BirthdayEditor initialBirthday={initialBirthday} />
      </div>

      <div className="mt-5 border-t-2 border-ink pt-5">
        <BioEditor initialBio={initialBio} />
      </div>
    </section>
  );
}

function AvatarEditor({
  username,
  initialAvatarUrl,
}: {
  username: string;
  initialAvatarUrl: string | null;
}) {
  const copy = useCopy(COPY);
  const locale = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const viewportRef = useRef(0);
  const naturalRef = useRef<{ width: number; height: number } | null>(null);
  const router = useRouter();
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(
    null,
  );
  const [viewport, setViewport] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const coverScale =
    natural && viewport > 0
      ? Math.max(viewport / natural.width, viewport / natural.height)
      : 1;
  const scale = coverScale * zoom;
  const imageWidth = natural ? natural.width * scale : 0;
  const imageHeight = natural ? natural.height * scale : 0;

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !previewUrl) return;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      if (width <= 0) return;
      viewportRef.current = width;
      setViewport(width);

      const imageSize = naturalRef.current;
      if (imageSize) {
        const nextScale = Math.max(
          width / imageSize.width,
          width / imageSize.height,
        );
        setZoom(1);
        setOffset({
          x: (width - imageSize.width * nextScale) / 2,
          y: (width - imageSize.height * nextScale) / 2,
        });
      }
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [previewUrl]);

  function centerImage(
    imageSize: { width: number; height: number },
    viewportSize: number,
  ) {
    const nextScale = Math.max(
      viewportSize / imageSize.width,
      viewportSize / imageSize.height,
    );
    setZoom(1);
    setOffset({
      x: (viewportSize - imageSize.width * nextScale) / 2,
      y: (viewportSize - imageSize.height * nextScale) / 2,
    });
  }

  function clampOffset(x: number, y: number, nextScale: number) {
    if (!natural) return { x: 0, y: 0 };
    const width = natural.width * nextScale;
    const height = natural.height * nextScale;
    return {
      x: Math.min(0, Math.max(viewport - width, x)),
      y: Math.min(0, Math.max(viewport - height, y)),
    };
  }

  function resetSelection() {
    setPreviewUrl(null);
    setNatural(null);
    naturalRef.current = null;
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function openDialog() {
    setStatus(null);
    resetSelection();
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    if (uploading) return;
    dialogRef.current?.close();
  }

  function handleFile(file: File | undefined) {
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(copy.onlyTypes);
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError(copy.tooLarge);
      return;
    }

    setError(null);
    setNatural(null);
    naturalRef.current = null;
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    const image = new Image();
    image.onload = () => {
      const imageSize = {
        width: image.naturalWidth,
        height: image.naturalHeight,
      };
      naturalRef.current = imageSize;
      setNatural(imageSize);
      if (viewportRef.current > 0) centerImage(imageSize, viewportRef.current);
    };
    image.onerror = () => {
      setError(copy.readFailed);
    };
    image.src = url;
  }

  function handleZoom(nextZoom: number) {
    if (!natural || viewport <= 0) return;
    const centerX = (viewport / 2 - offset.x) / scale;
    const centerY = (viewport / 2 - offset.y) / scale;
    const nextScale = coverScale * nextZoom;
    setZoom(nextZoom);
    setOffset(
      clampOffset(
        viewport / 2 - centerX * nextScale,
        viewport / 2 - centerY * nextScale,
        nextScale,
      ),
    );
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!previewUrl || uploading) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    setOffset(
      clampOffset(
        drag.originX + event.clientX - drag.startX,
        drag.originY + event.clientY - drag.startY,
        scale,
      ),
    );
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null;
  }

  async function confirmAvatar() {
    const image = imageRef.current;
    if (!image || !natural || viewport <= 0 || uploading) return;

    setUploading(true);
    setError(null);

    try {
      const size = 512;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      if (!context) throw new Error(copy.cropperUnsupported);

      const sourceX = -offset.x / scale;
      const sourceY = -offset.y / scale;
      const sourceSize = viewport / scale;
      context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceSize,
        sourceSize,
        0,
        0,
        size,
        size,
      );

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", 0.9);
      });
      if (!blob) throw new Error(copy.processFailed);

      const formData = new FormData();
      formData.append(
        "avatar",
        new File([blob], "avatar.jpg", { type: "image/jpeg" }),
      );

      const response = await fetch("/api/v1/me/avatar", {
        method: "POST",
        body: formData,
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        const message = result?.error?.message as string | undefined;
        throw new Error(
          message ? translateApiMessage(locale, message) : copy.uploadFailed,
        );
      }

      setAvatarUrl(result.data.avatarUrl);
      setStatus(copy.updated);
      dialogRef.current?.close();
      router.refresh();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : copy.uploadFailed,
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={openDialog}
        aria-haspopup="dialog"
        aria-label={copy.changeAvatar}
        className={`group relative h-[88px] w-[88px] shrink-0 rounded-full border-2 border-ink bg-card shadow-hard-sm ${focusRing}`}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt={format(copy.avatarAlt, { name: username })}
            className="h-full w-full rounded-full border-2 border-ink object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-full border-2 border-ink bg-mustard font-serif text-4xl font-black text-ink">
            {username.trim().slice(0, 1).toUpperCase() || copy.fallbackAvatar}
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 rounded-b-full bg-ink/70 py-0.5 text-center text-[10px] font-bold text-white">
          {copy.change}
        </span>
      </button>

      <p className="mt-2 max-w-[88px] text-center text-xs leading-5 text-ink-muted">
        {copy.clickHint}
      </p>

      {status ? (
        <p role="status" className="mt-2 text-xs font-bold text-moss">
          {status}
        </p>
      ) : null}

      <dialog
        ref={dialogRef}
        aria-labelledby="avatar-dialog-title"
        aria-describedby="avatar-dialog-desc"
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClose={resetSelection}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeDialog();
        }}
        className="m-auto w-[calc(100vw-2rem)] max-w-[420px] border-[2.5px] border-ink bg-card p-4 text-ink shadow-hard-lg backdrop:bg-ink/60 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="avatar-dialog-title" className="font-serif text-xl font-black text-ink">
              {copy.dialogTitle}
            </h2>
            <p id="avatar-dialog-desc" className="mt-1 text-sm text-ink-muted">
              {copy.dialogDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            disabled={uploading}
            aria-label={copy.close}
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-card text-ink-muted hover:bg-paper-deep disabled:opacity-50 ${focusRing}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {previewUrl ? (
          <>
            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative mx-auto mt-4 aspect-square w-full max-w-[320px] cursor-grab touch-none overflow-hidden rounded-full border-2 border-ink bg-paper active:cursor-grabbing"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imageRef}
                src={previewUrl}
                alt={copy.pendingAvatarAlt}
                draggable={false}
                className="pointer-events-none absolute left-0 top-0 max-w-none select-none"
                style={{
                  width: imageWidth,
                  height: imageHeight,
                  transform: `translate(${offset.x}px, ${offset.y}px)`,
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/70"
              />
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-sm text-ink-muted">
                <label htmlFor="avatar-zoom">{copy.zoom}</label>
                <span>{Math.round(zoom * 100)}%</span>
              </div>
              <input
                id="avatar-zoom"
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                onChange={(event) => handleZoom(Number(event.target.value))}
                disabled={uploading}
                className={`mt-2 h-11 w-full accent-brick ${focusRing}`}
              />
            </div>
          </>
        ) : (
          <div className="mt-5 flex min-h-[220px] flex-col items-center justify-center gap-3 border-2 border-dashed border-ink bg-paper p-6 text-center">
            <p className="text-sm text-ink-muted">{copy.pickHint}</p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`btn btn-primary ${focusRing}`}
            >
              {copy.chooseImage}
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(event) => {
            handleFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />

        {previewUrl ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className={`mt-3 inline-flex min-h-11 items-center border-b-2 border-ink text-sm font-bold text-ink hover:border-brick hover:text-brick disabled:opacity-50 ${focusRing}`}
          >
            {copy.reselect}
          </button>
        ) : null}

        {error ? (
          <p role="alert" className="notice notice-danger mt-3">
            {error}
          </p>
        ) : null}

        <div className="mt-5 flex flex-col gap-3 border-t-2 border-ink pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={closeDialog}
            disabled={uploading}
            className={`btn btn-ghost ${focusRing}`}
          >
            {copy.cancel}
          </button>
          <button
            type="button"
            onClick={confirmAvatar}
            disabled={!previewUrl || uploading}
            className={`btn btn-primary ${focusRing}`}
          >
            {uploading ? copy.uploading : copy.confirm}
          </button>
        </div>
      </dialog>
    </div>
  );
}

function BirthdayEditor({
  initialBirthday,
}: {
  initialBirthday: string | null;
}) {
  const copy = useCopy(COPY);
  const locale = useLocale();
  const router = useRouter();
  const [saved, setSaved] = useState(initialBirthday);
  const [draft, setDraft] = useState(initialBirthday ?? "");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const decade = getDecadeTag(editing ? draft : saved, locale);

  async function saveBirthday() {
    if (saving) return;

    setSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/v1/me/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ birthday: draft || null }),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        const message = result?.error?.message as string | undefined;
        throw new Error(
          message
            ? translateApiMessage(locale, message)
            : copy.birthdaySaveFailed,
        );
      }

      const next = (result?.data?.birthday ?? null) as string | null;
      setSaved(next);
      setDraft(next ?? "");
      setEditing(false);
      setStatus(copy.birthdaySaved);
      router.refresh();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : copy.birthdaySaveFailed,
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
            {copy.birthdayLabel}
          </h2>
          <p className="mt-1 text-xs leading-5 text-ink-muted">
            {copy.birthdayHint}
          </p>
        </div>
        {!editing ? (
          <button
            type="button"
            onClick={() => {
              setDraft(saved ?? "");
              setError(null);
              setStatus(null);
              setEditing(true);
            }}
            className={`inline-flex min-h-11 items-center gap-1.5 border-2 border-ink bg-card px-3 text-sm font-bold text-ink shadow-hard-sm transition-colors hover:bg-mustard ${focusRing}`}
          >
            {saved ? copy.editBirthday : copy.addBirthday}
          </button>
        ) : null}
      </div>

      {!editing ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {decade ? (
            <>
              <span className="inline-flex min-h-9 items-center border-2 border-ink bg-mustard px-2.5 text-[11px] font-bold text-ink shadow-hard-sm">
                {format(copy.decade, { label: decade.label })}
              </span>
              <span className="text-xs text-ink-muted">
                {decade.range} · {decade.note}
              </span>
            </>
          ) : (
            <span className="border-2 border-dashed border-ink/40 bg-paper/60 px-3 py-2 text-xs text-ink-muted">
              {copy.noBirthday}
            </span>
          )}
          {status ? (
            <p role="status" className="text-xs font-bold text-moss">
              {status}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="mt-3">
          <label htmlFor="profile-birthday" className="field-label">
            {copy.birthdayField}
          </label>
          <input
            id="profile-birthday"
            type="date"
            min="1900-01-01"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className={`field max-w-xs ${focusRing}`}
          />
          <p className="mt-2 text-xs text-ink-muted">
            {decade
              ? format(copy.decadePreview, {
                  label: decade.label,
                  note: decade.note,
                })
              : copy.decadePreviewEmpty}
          </p>

          {error ? (
            <p role="alert" className="notice notice-danger mt-2">
              {error}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={saveBirthday}
              disabled={saving}
              className={`btn btn-primary ${focusRing}`}
            >
              {saving ? copy.saving : copy.saveBirthday}
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(saved ?? "");
                setError(null);
                setEditing(false);
              }}
              disabled={saving}
              className={`btn btn-ghost ${focusRing}`}
            >
              {copy.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function BioEditor({ initialBio }: { initialBio: string }) {
  const copy = useCopy(COPY);
  const locale = useLocale();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const [savedBio, setSavedBio] = useState(initialBio);
  const [draft, setDraft] = useState(initialBio);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const dirty = draft !== savedBio;

  useEffect(() => {
    if (editing) textareaRef.current?.focus();
  }, [editing]);

  useEffect(() => {
    if (!editing || !dirty) return;

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [editing, dirty]);

  function startEditing() {
    setDraft(savedBio);
    setError(null);
    setStatus(null);
    setEditing(true);
  }

  function cancelEditing() {
    if (dirty && !window.confirm(copy.discardConfirm)) return;
    setDraft(savedBio);
    setError(null);
    setEditing(false);
    requestAnimationFrame(() => editButtonRef.current?.focus());
  }

  async function saveBio() {
    if (saving) return;

    const nextBio = draft.trim();
    if (nextBio === savedBio) {
      setDraft(nextBio);
      setEditing(false);
      requestAnimationFrame(() => editButtonRef.current?.focus());
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/v1/me/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bio: nextBio }),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        const message = result?.error?.message as string | undefined;
        throw new Error(
          message ? translateApiMessage(locale, message) : copy.saveFailed,
        );
      }

      setSavedBio(nextBio);
      setDraft(nextBio);
      setStatus(copy.bioSaved);
      setEditing(false);
      requestAnimationFrame(() => editButtonRef.current?.focus());
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : copy.saveFailed,
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
          {copy.bioLabel}
        </h2>
        {!editing ? (
          <button
            ref={editButtonRef}
            type="button"
            onClick={startEditing}
            className={`inline-flex min-h-11 items-center gap-1.5 border-2 border-ink bg-card px-3 text-sm font-bold text-ink shadow-hard-sm transition-colors hover:bg-mustard ${focusRing}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                d="M4 20l4.5-1 9.8-9.8a2.1 2.1 0 0 0-3-3L5.5 16 4 20z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {savedBio ? copy.edit : copy.addBio}
          </button>
        ) : null}
      </div>

      {!editing ? (
        <div className="mt-2">
          <p
            className={`whitespace-pre-line text-sm leading-7 ${
              savedBio ? "text-ink" : "text-ink-muted"
            }`}
          >
            {savedBio || copy.emptyBio}
          </p>
          {status ? (
            <p role="status" className="mt-2 text-xs font-bold text-moss">
              {status}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="mt-2">
          <label htmlFor="profile-bio" className="sr-only">
            {copy.bioAria}
          </label>
          <textarea
            id="profile-bio"
            ref={textareaRef}
            value={draft}
            rows={4}
            maxLength={MAX_BIO_LENGTH}
            aria-describedby="profile-bio-count"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                event.preventDefault();
                void saveBio();
              } else if (event.key === "Escape") {
                event.preventDefault();
                cancelEditing();
              }
            }}
            className={`field leading-7 ${focusRing}`}
            placeholder={copy.bioPlaceholder}
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-ink-muted">{copy.bioHint}</p>
            <span
              id="profile-bio-count"
              className={`text-xs tabular-nums ${
                draft.length >= MAX_BIO_LENGTH
                  ? "text-brick"
                  : "text-ink-muted"
              }`}
            >
              {draft.length}/{MAX_BIO_LENGTH}
            </span>
          </div>

          {error ? (
            <p
              role="alert"
              className="notice notice-danger mt-2"
            >
              {error}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={saveBio}
              disabled={saving}
              className={`btn btn-primary ${focusRing}`}
            >
              {saving ? copy.saving : copy.save}
            </button>
            <button
              type="button"
              onClick={cancelEditing}
              disabled={saving}
              className={`btn btn-ghost ${focusRing}`}
            >
              {copy.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
