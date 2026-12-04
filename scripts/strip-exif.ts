import { readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { sanitizeImage } from "../lib/image";

const MIME_BY_EXTENSION: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

const root = path.resolve(
  process.cwd(),
  process.env.UPLOAD_DIR ?? "storage/uploads",
);

async function walk(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(fullPath)));
    } else {
      files.push(fullPath);
    }
  }

  return files;
}

async function main() {
  let processed = 0;
  let skipped = 0;
  let failed = 0;

  let files: string[] = [];
  try {
    files = await walk(root);
  } catch {
    console.log(`目录不存在，跳过：${root}`);
    return;
  }

  for (const filePath of files) {
    const mime = MIME_BY_EXTENSION[path.extname(filePath).toLowerCase()];
    if (!mime) {
      skipped += 1;
      continue;
    }

    try {
      const input = await readFile(filePath);
      const output = await sanitizeImage(input, mime);
      const temporary = `${filePath}.tmp`;
      await writeFile(temporary, output);
      await rename(temporary, filePath);
      processed += 1;
      console.log(`已处理 ${path.relative(root, filePath)}`);
    } catch (error) {
      failed += 1;
      console.error(
        `处理失败 ${path.relative(root, filePath)}：`,
        error instanceof Error ? error.message : error,
      );
    }
  }

  console.log(
    `完成：处理 ${processed}，跳过 ${skipped}，失败 ${failed}，目录 ${root}`,
  );

  if (failed > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
