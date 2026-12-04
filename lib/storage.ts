import OSS from "ali-oss";
import { randomUUID } from "node:crypto";

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

let client: InstanceType<typeof OSS> | null = null;

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`缺少 ${name} 配置`);
  return value;
}

export function getOssClient() {
  if (client) return client;

  client = new OSS({
    region: process.env.OSS_REGION?.trim() || "oss-cn-beijing",
    endpoint: process.env.OSS_ENDPOINT?.trim() || undefined,
    bucket: required("OSS_BUCKET"),
    accessKeyId: required("OSS_ACCESS_KEY_ID"),
    accessKeySecret: required("OSS_ACCESS_KEY_SECRET"),
    secure: true,
  });

  return client;
}

export function publicImageUrl(key: string) {
  if (/^https?:\/\//i.test(key)) return key;

  const configured = process.env.OSS_PUBLIC_BASE_URL?.trim();
  const base = configured
    ? configured.replace(/\/+$/, "")
    : `https://${required("OSS_BUCKET")}.${
        process.env.OSS_REGION?.trim() || "oss-cn-beijing"
      }.aliyuncs.com`;

  return `${base}/${key}`;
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

  const key = `${folder}/${randomUUID()}.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  await getOssClient().put(key, buffer, { mime: file.type });

  return { key, url: publicImageUrl(key) };
}
