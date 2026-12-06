import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  itemAliases,
  itemImages,
  items,
  itemTags,
  tags,
} from "@/db/schema";
import { fail, ok } from "@/lib/api/response";
import { deferAnalyticsEvent } from "@/lib/analytics/server";
import {
  formError,
  formRateLimited,
  isSameOrigin,
  redirectTo,
  wantsJson,
} from "@/lib/auth/http";
import { getSessionUser } from "@/lib/auth/session";
import { DECADES, isCategoryKey } from "@/lib/categories";
import { listItems } from "@/lib/items";
import { isRegionKey, REGION_KEYS, type RegionKey } from "@/lib/regions";
import { rateLimit } from "@/lib/rate-limit";
import {
  hasSensitiveContent,
  SENSITIVE_CONTENT_MESSAGE,
} from "@/lib/content-filter";
import { saveImage, deleteStoredImage } from "@/lib/storage";

const querySchema = z.object({
  keyword: z.string().trim().max(60).optional(),
  category: z.enum(["used", "play", "eat", "watch"]).optional(),
  region: z.enum([...REGION_KEYS] as [RegionKey, ...RegionKey[]]).optional(),
  decade: z.coerce.number().int().optional(),
  page: z.coerce.number().int().min(1).max(999).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const raw: Record<string, string | undefined> = {};

  for (const [key, value] of url.searchParams) {
    raw[key] = value === "" ? undefined : value;
  }

  const parsed = querySchema.safeParse(raw);

  if (!parsed.success) {
    return fail(
      400,
      "BAD_REQUEST",
      "查询参数不合法",
      parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  if (
    parsed.data.decade !== undefined &&
    !DECADES.includes(parsed.data.decade as (typeof DECADES)[number])
  ) {
    return fail(400, "BAD_REQUEST", "年代参数不合法", {
      allowed: DECADES,
    });
  }

  try {
    const result = await listItems({
      keyword: parsed.data.keyword,
      category: parsed.data.category,
      region: parsed.data.region,
      decade: parsed.data.decade,
      page: parsed.data.page,
      pageSize: parsed.data.pageSize,
    });

    return ok(result);
  } catch (error) {
    console.error("[api/items] 查询失败", error);
    return fail(500, "INTERNAL_ERROR", "条目查询失败");
  }
}

function splitList(value: string) {
  return Array.from(
    new Set(
      value
        .split(/[,，、]/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

function tagSlug(name: string) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base.length >= 2
    ? base.slice(0, 60)
    : `tag-${randomUUID().slice(0, 8)}`;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return fail(403, "FORBIDDEN", "请求来源不合法");
  }

  if (wantsJson(request)) {
    return fail(400, "BAD_REQUEST", "投稿暂仅支持表单提交");
  }

  const user = await getSessionUser();
  if (!user) {
    return redirectTo(request, "/login?next=/submit");
  }

  const limited = rateLimit(`submit:${user.id}`, 10, 60 * 60 * 1000);
  if (!limited.ok) {
    return formRateLimited(request, "/submit", limited.retryAfterSeconds);
  }

  const formData = await request.formData();
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const region = String(formData.get("region") ?? "mainland") || "mainland";
  const yearStart = Number(formData.get("yearStart"));
  const yearEnd = Number(formData.get("yearEnd"));
  const summary = String(formData.get("summary") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const aliases = splitList(String(formData.get("aliases") ?? "")).slice(0, 10);
  const tagNames = splitList(String(formData.get("tags") ?? "")).slice(0, 10);

  if (title.length < 2 || title.length > 120) {
    return formError(request, "/submit", "名称长度需为 2–120 字");
  }

  if (!isCategoryKey(category)) {
    return formError(request, "/submit", "请选择正确的分类");
  }

  if (!isRegionKey(region)) {
    return formError(request, "/submit", "请选择正确的地区");
  }

  if (
    !Number.isInteger(yearStart) ||
    !Number.isInteger(yearEnd) ||
    yearStart < 1900 ||
    yearEnd > 2100 ||
    yearStart > yearEnd
  ) {
    return formError(request, "/submit", "年代范围不合法");
  }

  if (content.length < 1 || content.length > 10_000) {
    return formError(request, "/submit", "主介绍长度需为 1–10000 字");
  }

  if (summary.length > 280) {
    return formError(request, "/submit", "摘要不能超过 280 字");
  }

  if (aliases.some((alias) => alias.length > 120)) {
    return formError(request, "/submit", "单个别名不能超过 120 字");
  }

  if (tagNames.some((tag) => tag.length > 40)) {
    return formError(request, "/submit", "单个标签不能超过 40 字");
  }

  if (hasSensitiveContent(title, summary, content, ...aliases, ...tagNames)) {
    return formError(request, "/submit", SENSITIVE_CONTENT_MESSAGE);
  }

  const [duplicateTitle] = await db
    .select({ title: items.title })
    .from(items)
    .where(sql`lower(${items.title}) = lower(${title})`)
    .limit(1);

  const [duplicateAlias] = await db
    .select({ title: items.title })
    .from(itemAliases)
    .innerJoin(items, eq(itemAliases.itemId, items.id))
    .where(sql`lower(${itemAliases.alias}) = lower(${title})`)
    .limit(1);

  const duplicate = duplicateTitle ?? duplicateAlias;
  if (duplicate) {
    return formError(
      request,
      "/submit",
      `已存在条目「${duplicate.title}」，请先搜索并选择已有条目`,
    );
  }

  let coverImageKey: string | null = null;
  const savedKeys: string[] = [];
  const cover = formData.get("cover");

  if (cover instanceof File && cover.size > 0) {
    try {
      const saved = await saveImage(cover, "items");
      coverImageKey = saved.key;
      savedKeys.push(saved.key);
    } catch (error) {
      return formError(
        request,
        "/submit",
        error instanceof Error ? error.message : "图片上传失败",
      );
    }
  }

  const attachments = formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (attachments.length > 6) {
    await Promise.all(savedKeys.map((key) => deleteStoredImage(key)));
    return formError(request, "/submit", "附属图最多 6 张");
  }

  const attachmentKeys: string[] = [];

  for (const file of attachments) {
    try {
      const saved = await saveImage(file, "items");
      attachmentKeys.push(saved.key);
      savedKeys.push(saved.key);
    } catch (error) {
      await Promise.all(savedKeys.map((key) => deleteStoredImage(key)));
      return formError(
        request,
        "/submit",
        error instanceof Error ? error.message : "附属图上传失败",
      );
    }
  }

  try {
    const [created] = await db
      .insert(items)
      .values({
        title,
        category,
        region,
        yearStart,
        yearEnd,
        summary: summary || null,
        content,
        coverImageKey,
        status: "pending",
        createdBy: user.id,
      })
      .returning({ id: items.id });

    if (aliases.length > 0) {
      await db
        .insert(itemAliases)
        .values(aliases.map((alias) => ({ itemId: created.id, alias })))
        .onConflictDoNothing();
    }

    if (coverImageKey) {
      await db.insert(itemImages).values({
        itemId: created.id,
        key: coverImageKey,
        sortOrder: 0,
      });
    }

    if (attachmentKeys.length > 0) {
      await db.insert(itemImages).values(
        attachmentKeys.map((key, index) => ({
          itemId: created.id,
          key,
          sortOrder: index + 1,
        })),
      );
    }

    const tagIds: string[] = [];
    for (const name of tagNames) {
      let [tag] = await db
        .select({ id: tags.id })
        .from(tags)
        .where(eq(tags.name, name))
        .limit(1);

      if (!tag) {
        [tag] = await db
          .insert(tags)
          .values({ name, slug: tagSlug(name) })
          .onConflictDoNothing()
          .returning({ id: tags.id });
      }

      if (tag) tagIds.push(tag.id);
    }

    if (tagIds.length > 0 && created) {
      await db
        .insert(itemTags)
        .values(tagIds.map((tagId) => ({ itemId: created.id, tagId })))
        .onConflictDoNothing();
    }

    await deferAnalyticsEvent({
      name: "submit",
      path: "/submit",
      itemId: created.id,
      request,
      user,
    });

    return redirectTo(request, "/me/submissions?submitted=pending#my-items");
  } catch (error) {
    console.error("[api/items] 投稿失败", error);
    await Promise.all(savedKeys.map((key) => deleteStoredImage(key)));
    return formError(request, "/submit", "投稿失败，请稍后再试");
  }
}
