import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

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

export function storageRoot() {
  return path.resolve(
    process.cwd(),
    process.env.UPLOAD_DIR ?? "storage/uploads",
  );
}

export function contentTypeForExtension(extension: string) {
  return CONTENT_TYPES[extension.toLowerCase()] ?? "application/octet-stream";
}

export async function saveImage(file: File, folder: string) {
  const extension = IMAGE_TYPES[file.type];

  if (!extension) {
    throw new Error("仅支持 jpg、png、webp 图片");
  }

  if (file.size <= 0) {
    throw new Error("图片文件为空");
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("图片不能超过 5MB");
  }

  if (!/^[a-z0-9-]+$/.test(folder)) {
    throw new Error("存储目录不合法");
  }

  const directory = path.join(storageRoot(), folder);
  await mkdir(directory, { recursive: true });

  const filename = `${randomUUID()}.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(directory, filename), buffer);

  return {
    url: `/api/v1/uploads/${folder}/${filename}`,
    bytes: file.size,
  };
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

  const root = storageRoot();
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
