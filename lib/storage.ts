import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { sanitizeImage } from "@/lib/image";

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export type StoredImage = {
  key: string;
  url: string;
};

export type StorageDriver = {
  save(file: File, folder: string): Promise<StoredImage>;
};

export function uploadsRoot() {
  return path.resolve(
    process.cwd(),
    process.env.UPLOAD_DIR ?? "storage/uploads",
  );
}

export function publicImageUrl(key: string) {
  if (/^https?:\/\//i.test(key)) return key;
  return `/api/v1/uploads/${key}`;
}

export function contentTypeForExtension(extension: string) {
  return CONTENT_TYPES[extension.toLowerCase()] ?? "application/octet-stream";
}

const localDriver: StorageDriver = {
  async save(file, folder) {
    const extension = IMAGE_TYPES[file.type];
    if (!extension) throw new Error("仅支持 jpg、png、webp 图片");
    if (file.size <= 0) throw new Error("图片文件为空");
    if (file.size > MAX_IMAGE_BYTES) throw new Error("图片不能超过 5MB");
    if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(folder)) {
      throw new Error("存储目录不合法");
    }

    const directory = path.join(uploadsRoot(), folder);
    await mkdir(directory, { recursive: true });

    const key = `${folder}/${randomUUID()}.${extension}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const sanitized = await sanitizeImage(buffer, file.type);

    if (sanitized.length > MAX_IMAGE_BYTES) {
      throw new Error("图片处理后超过 5MB");
    }

    await writeFile(path.join(uploadsRoot(), key), sanitized);

    return { key, url: publicImageUrl(key) };
  },
};

export function getStorageDriver(): StorageDriver {
  const driver = process.env.STORAGE_DRIVER?.trim() || "local";
  if (driver !== "local") {
    throw new Error(`暂不支持的存储驱动：${driver}`);
  }
  return localDriver;
}

export async function saveImage(file: File, folder: string) {
  return getStorageDriver().save(file, folder);
}

export async function deleteStoredImage(key: string) {
  if (/^https?:\/\//i.test(key)) return;

  const root = uploadsRoot();
  const filePath = path.resolve(root, key);

  if (!filePath.startsWith(`${root}${path.sep}`)) return;

  await unlink(filePath).catch(() => undefined);
}

export async function readStoredFile(segments: string[]) {
  if (
    segments.length === 0 ||
    segments.some(
      (segment) =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        !/^[a-zA-Z0-9._-]+$/.test(segment),
    )
  ) {
    return null;
  }

  const root = uploadsRoot();
  const filePath = path.resolve(root, ...segments);

  if (!filePath.startsWith(`${root}${path.sep}`)) return null;

  try {
    const buffer = await readFile(filePath);
    const extension = path.extname(filePath).slice(1);
    return { buffer, contentType: contentTypeForExtension(extension) };
  } catch {
    return null;
  }
}
