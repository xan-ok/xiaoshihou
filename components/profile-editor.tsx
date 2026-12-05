"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getDecadeTag } from "@/lib/user-badges";

const MAX_BIO_LENGTH = 500;
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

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
  return (
    <section className="border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-7">
      <div className="flex flex-wrap items-center gap-4 sm:gap-5">
        <AvatarEditor
          username={username}
          initialAvatarUrl={initialAvatarUrl}
        />
        <div className="min-w-0">
          <span className="stamp text-ink-muted">MEMBER FILE</span>
          <h1 className="mt-2 truncate font-serif text-2xl font-black text-ink sm:text-3xl">
            {username}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {role === "admin" ? "管理员" : "普通用户"} · 注册于小时候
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
      setError("仅支持 jpg、png、webp 图片");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError("图片不能超过 5MB");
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
      setError("图片读取失败，请换一张试试");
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
      if (!context) throw new Error("浏览器不支持图片裁剪");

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
      if (!blob) throw new Error("图片处理失败，请重试");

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
        throw new Error(result?.error?.message ?? "头像上传失败，请重试");
      }

      setAvatarUrl(result.data.avatarUrl);
      setStatus("头像已更新");
      dialogRef.current?.close();
      router.refresh();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "头像上传失败，请重试",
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
        aria-label="更换头像"
        className={`group relative h-[88px] w-[88px] shrink-0 rounded-full border-2 border-ink bg-card shadow-hard-sm ${focusRing}`}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt={`${username} 的头像`}
            className="h-full w-full rounded-full border-2 border-ink object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-full border-2 border-ink bg-mustard font-serif text-4xl font-black text-ink">
            {username.trim().slice(0, 1).toUpperCase() || "小"}
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 rounded-b-full bg-ink/70 py-0.5 text-center text-[10px] font-bold text-white">
          更换
        </span>
      </button>

      <p className="mt-2 max-w-[88px] text-center text-xs leading-5 text-ink-muted">
        点击头像更换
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
              更换头像
            </h2>
            <p id="avatar-dialog-desc" className="mt-1 text-sm text-ink-muted">
              拖动图片调整位置，滑动缩放，圆形区域为最终头像。
            </p>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            disabled={uploading}
            aria-label="关闭"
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
                alt="待裁剪的头像"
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
                <label htmlFor="avatar-zoom">缩放</label>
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
            <p className="text-sm text-ink-muted">
              选择一张 jpg、png 或 webp 图片，最大 5MB。
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`btn btn-primary ${focusRing}`}
            >
              选择图片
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
            重新选择图片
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
            取消
          </button>
          <button
            type="button"
            onClick={confirmAvatar}
            disabled={!previewUrl || uploading}
            className={`btn btn-primary ${focusRing}`}
          >
            {uploading ? "上传中…" : "确认上传"}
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
  const router = useRouter();
  const [saved, setSaved] = useState(initialBirthday);
  const [draft, setDraft] = useState(initialBirthday ?? "");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const decade = getDecadeTag(editing ? draft : saved);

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
        throw new Error(result?.error?.message ?? "生日保存失败，请重试");
      }

      const next = (result?.data?.birthday ?? null) as string | null;
      setSaved(next);
      setDraft(next ?? "");
      setEditing(false);
      setStatus("生日已保存，年代标签已更新");
      router.refresh();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "生日保存失败，请重试",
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
            生日 / BIRTHDAY
          </h2>
          <p className="mt-1 text-xs leading-5 text-ink-muted">
            只取出生年份生成年代标签，具体生日不会公开。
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
            {saved ? "修改生日" : "填写生日"}
          </button>
        ) : null}
      </div>

      {!editing ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {decade ? (
            <>
              <span className="inline-flex min-h-9 items-center border-2 border-ink bg-mustard px-2.5 text-[11px] font-bold text-ink shadow-hard-sm">
                年代 · {decade.label}
              </span>
              <span className="text-xs text-ink-muted">
                {decade.range} · {decade.note}
              </span>
            </>
          ) : (
            <span className="border-2 border-dashed border-ink/40 bg-paper/60 px-3 py-2 text-xs text-ink-muted">
              还没有填写生日，填写后会生成专属年代标签。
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
            出生日期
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
              ? `将生成年代标签「${decade.label}」：${decade.note}。`
              : "选择出生日期后，会按出生年份生成年代标签。"}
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
              {saving ? "保存中…" : "保存生日"}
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
              取消
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function BioEditor({ initialBio }: { initialBio: string }) {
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
    if (dirty && !window.confirm("有未保存的修改，确定放弃吗？")) return;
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
        throw new Error(result?.error?.message ?? "保存失败，请重试");
      }

      setSavedBio(nextBio);
      setDraft(nextBio);
      setStatus("个人介绍已保存");
      setEditing(false);
      requestAnimationFrame(() => editButtonRef.current?.focus());
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "保存失败，请重试",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
          个人介绍 / BIO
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
            {savedBio ? "编辑" : "添加介绍"}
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
            {savedBio || "还没有个人介绍，写几句吧。"}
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
            个人介绍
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
            placeholder="介绍一下你和这些老物件的故事……"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-ink-muted">
              支持换行，⌘/Ctrl + Enter 保存，Esc 取消
            </p>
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
              {saving ? "保存中…" : "保存"}
            </button>
            <button
              type="button"
              onClick={cancelEditing}
              disabled={saving}
              className={`btn btn-ghost ${focusRing}`}
            >
              取消
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
