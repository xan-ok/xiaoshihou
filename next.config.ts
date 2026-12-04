import type { NextConfig } from "next";

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  { protocol: "https", hostname: "**.aliyuncs.com" },
];

const publicBaseUrl = process.env.OSS_PUBLIC_BASE_URL?.trim();
if (publicBaseUrl) {
  try {
    const url = new URL(publicBaseUrl);
    remotePatterns.push({
      protocol: url.protocol === "http:" ? "http" : "https",
      hostname: url.hostname,
    });
  } catch {
    // 忽略非法 URL，运行时上传会给出明确错误
  }
}

const nextConfig: NextConfig = {
  serverExternalPackages: ["ali-oss"],
  images: {
    remotePatterns,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
