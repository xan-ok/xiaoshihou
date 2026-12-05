import {
  and,
  asc,
  avg,
  count,
  desc,
  eq,
  exists,
  gte,
  ilike,
  inArray,
  isNotNull,
  isNull,
  lte,
  notExists,
  or,
  sql,
} from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  itemAliases,
  itemImages,
  itemRatings,
  itemTags,
  items,
  supplementImages,
  supplements,
  tags,
  users,
} from "@/db/schema";
import type { CategoryKey } from "./categories";
import type { Locale } from "./i18n/config";
import { matchRegionKeys, type RegionKey } from "./regions";
import { publicImageUrl } from "./storage";

export type ListItemsParams = {
  keyword?: string;
  category?: CategoryKey;
  region?: RegionKey;
  decade?: number;
  createdBy?: string;
  page?: number;
  pageSize?: number;
  sort?: "archive" | "latest";
  locale?: Locale;
};

export type ItemListItem = {
  id: string;
  title: string;
  category: CategoryKey;
  region: RegionKey;
  yearStart: number;
  yearEnd: number;
  summary: string | null;
  coverImageUrl: string | null;
  tags: string[];
};

export type RatedItemListItem = ItemListItem & {
  ratingAverage: number;
  ratingCount: number;
};

export type ItemDetail = {
  id: string;
  title: string;
  summary: string | null;
  originalTitle: string;
  hasTranslations: boolean;
  category: CategoryKey;
  region: RegionKey;
  yearStart: number;
  yearEnd: number;
  content: string;
  coverImageUrl: string | null;
  coverIsAiGenerated: boolean;
  status: string;
  mergedIntoId: string | null;
  aliases: string[];
  tags: string[];
  images: { id: string; url: string }[];
  submitterBanned: boolean;
  supplements: {
    id: string;
    content: string;
    createdAt: Date;
    userId: string;
    username: string;
    deletedAt: Date | null;
    avatarUrl: string | null;
    birthday: string | null;
    images: { id: string; url: string }[];
  }[];
  submitter: {
    id: string;
    username: string;
    deletedAt: Date | null;
    avatarUrl: string | null;
    birthday: string | null;
  } | null;
};

function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, "\\$&");
}

export async function listItems(params: ListItemsParams) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize ?? 12));
  const locale = params.locale ?? "zh-cn";
  const keyword = params.keyword?.trim();

  const conditions: SQL[] = [
    eq(items.status, "published"),
    isNull(items.mergedIntoId),
    notExists(
      db
        .select({ one: sql`1` })
        .from(users)
        .where(
          and(eq(users.id, items.createdBy), isNotNull(users.bannedAt)),
        ),
    ),
  ];

  if (params.category) {
    conditions.push(eq(items.category, params.category));
  }

  if (params.region) {
    conditions.push(eq(items.region, params.region));
  }

  if (params.createdBy) {
    conditions.push(eq(items.createdBy, params.createdBy));
  }

  if (params.decade) {
    conditions.push(
      lte(items.yearStart, params.decade + 9),
      gte(items.yearEnd, params.decade),
    );
  }

  if (keyword) {
    const pattern = `%${escapeLike(keyword)}%`;
    const regionKeys = matchRegionKeys(keyword);
    const keywordCondition = or(
      ilike(items.title, pattern),
      ilike(items.titleEn, pattern),
      ilike(items.titleZhTw, pattern),
      regionKeys.length > 0
        ? inArray(items.region, regionKeys)
        : undefined,
      exists(
        db
          .select({ one: sql`1` })
          .from(itemAliases)
          .where(
            and(
              eq(itemAliases.itemId, items.id),
              ilike(itemAliases.alias, pattern),
            ),
          ),
      ),
      exists(
        db
          .select({ one: sql`1` })
          .from(itemTags)
          .innerJoin(tags, eq(itemTags.tagId, tags.id))
          .where(
            and(
              eq(itemTags.itemId, items.id),
              ilike(tags.name, pattern),
            ),
          ),
      ),
    );
    if (keywordCondition) conditions.push(keywordCondition);
  }

  const where = and(...conditions);

  const [{ total }] = await db
    .select({ total: count() })
    .from(items)
    .where(where);

  const orderBy =
    params.sort === "latest"
      ? [desc(items.createdAt), desc(items.yearStart)]
      : [asc(items.yearStart), asc(items.title)];

  const rows = await db
    .select({
      id: items.id,
      title: items.title,
      titleEn: items.titleEn,
      titleZhTw: items.titleZhTw,
      category: items.category,
      region: items.region,
      yearStart: items.yearStart,
      yearEnd: items.yearEnd,
      summary: items.summary,
      summaryEn: items.summaryEn,
      summaryZhTw: items.summaryZhTw,
      coverImageKey: items.coverImageKey,
    })
    .from(items)
    .where(where)
    .orderBy(...orderBy)
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const tagRows =
    rows.length > 0
      ? await db
          .select({ itemId: itemTags.itemId, name: tags.name })
          .from(itemTags)
          .innerJoin(tags, eq(itemTags.tagId, tags.id))
          .where(
            inArray(
              itemTags.itemId,
              rows.map((row) => row.id),
            ),
          )
      : [];

  const tagsByItem = new Map<string, string[]>();
  for (const row of tagRows) {
    const list = tagsByItem.get(row.itemId) ?? [];
    list.push(row.name);
    tagsByItem.set(row.itemId, list);
  }

  const result: ItemListItem[] = rows.map(
    ({ coverImageKey, titleEn, titleZhTw, summaryEn, summaryZhTw, ...row }) => ({
      ...row,
      title:
        locale === "zh-tw"
          ? (titleZhTw ?? row.title)
          : locale === "en"
            ? (titleEn ?? row.title)
            : row.title,
      summary:
        locale === "zh-tw"
          ? (summaryZhTw ?? row.summary)
          : locale === "en"
            ? (summaryEn ?? row.summary)
            : row.summary,
      category: row.category as CategoryKey,
      region: row.region as RegionKey,
      coverImageUrl: coverImageKey ? publicImageUrl(coverImageKey) : null,
      tags: tagsByItem.get(row.id) ?? [],
    }),
  );

  return {
    items: result,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  };
}

/**
 * 首页怀旧指数横条：按平均评分降序，未评分的条目按评分人数与入库时间补足。
 * 只取封面与卡片所需字段，避免为横向滚动条加载标签等额外查询。
 */
export async function listTopRatedItems({
  limit = 12,
  locale = "zh-cn",
}: {
  limit?: number;
  locale?: Locale;
} = {}): Promise<RatedItemListItem[]> {
  const pageSize = Math.min(24, Math.max(1, limit));

  const rows = await db
    .select({
      id: items.id,
      title: items.title,
      titleEn: items.titleEn,
      titleZhTw: items.titleZhTw,
      category: items.category,
      region: items.region,
      yearStart: items.yearStart,
      yearEnd: items.yearEnd,
      summary: items.summary,
      summaryEn: items.summaryEn,
      summaryZhTw: items.summaryZhTw,
      coverImageKey: items.coverImageKey,
      ratingAverage: avg(itemRatings.score),
      ratingCount: count(itemRatings.id),
    })
    .from(items)
    .leftJoin(itemRatings, eq(itemRatings.itemId, items.id))
    .where(
      and(
        eq(items.status, "published"),
        isNull(items.mergedIntoId),
        notExists(
          db
            .select({ one: sql`1` })
            .from(users)
            .where(
              and(eq(users.id, items.createdBy), isNotNull(users.bannedAt)),
            ),
        ),
      ),
    )
    .groupBy(items.id)
    .orderBy(
      sql`avg(${itemRatings.score}) desc nulls last`,
      sql`count(${itemRatings.id}) desc`,
      desc(items.createdAt),
    )
    .limit(pageSize);

  return rows.map(
    ({
      coverImageKey,
      titleEn,
      titleZhTw,
      summaryEn,
      summaryZhTw,
      ratingAverage,
      ratingCount,
      ...row
    }) => ({
      ...row,
      title:
        locale === "zh-tw"
          ? (titleZhTw ?? row.title)
          : locale === "en"
            ? (titleEn ?? row.title)
            : row.title,
      summary:
        locale === "zh-tw"
          ? (summaryZhTw ?? row.summary)
          : locale === "en"
            ? (summaryEn ?? row.summary)
            : row.summary,
      category: row.category as CategoryKey,
      region: row.region as RegionKey,
      coverImageUrl: coverImageKey ? publicImageUrl(coverImageKey) : null,
      tags: [],
      ratingAverage: ratingAverage ? Number(ratingAverage) : 0,
      ratingCount: Number(ratingCount ?? 0),
    }),
  );
}

export async function incrementItemView(id: string) {
  await db
    .update(items)
    .set({ viewCount: sql`${items.viewCount} + 1` })
    .where(eq(items.id, id));
}

export async function getItemDetail(
  id: string,
  locale: Locale = "zh-cn",
): Promise<ItemDetail | null> {
  const [item] = await db.select().from(items).where(eq(items.id, id)).limit(1);

  if (!item) return null;

  const [aliasRows, tagRows, supplementRows, submitterRows] = await Promise.all([
    db
      .select({ alias: itemAliases.alias })
      .from(itemAliases)
      .where(eq(itemAliases.itemId, id))
      .orderBy(asc(itemAliases.alias)),
    db
      .select({ name: tags.name })
      .from(itemTags)
      .innerJoin(tags, eq(itemTags.tagId, tags.id))
      .where(eq(itemTags.itemId, id))
      .orderBy(asc(tags.name)),
    db
      .select({
        id: supplements.id,
        content: supplements.content,
        createdAt: supplements.createdAt,
        userId: supplements.userId,
        username: users.username,
        deletedAt: users.deletedAt,
        avatarKey: users.avatarKey,
        birthday: users.birthday,
      })
      .from(supplements)
      .innerJoin(users, eq(supplements.userId, users.id))
      .where(
        and(
          eq(supplements.itemId, id),
          eq(supplements.status, "visible"),
          isNull(users.bannedAt),
        ),
      )
      .orderBy(asc(supplements.createdAt)),
    db
      .select({
        id: users.id,
        username: users.username,
        deletedAt: users.deletedAt,
        bannedAt: users.bannedAt,
        avatarKey: users.avatarKey,
        birthday: users.birthday,
      })
      .from(users)
      .where(eq(users.id, item.createdBy))
      .limit(1),
  ]);

  const imageRows = await db
    .select({ id: itemImages.id, key: itemImages.key })
    .from(itemImages)
    .where(eq(itemImages.itemId, id))
    .orderBy(asc(itemImages.sortOrder), asc(itemImages.createdAt));

  const supplementIds = supplementRows.map((row) => row.id);
  const supplementImageRows =
    supplementIds.length > 0
      ? await db
          .select({
            id: supplementImages.id,
            supplementId: supplementImages.supplementId,
            key: supplementImages.key,
          })
          .from(supplementImages)
          .where(inArray(supplementImages.supplementId, supplementIds))
          .orderBy(asc(supplementImages.sortOrder))
      : [];

  const supplementImagesBySupplement = new Map<
    string,
    { id: string; url: string }[]
  >();

  for (const image of supplementImageRows) {
    const list = supplementImagesBySupplement.get(image.supplementId) ?? [];
    list.push({ id: image.id, url: publicImageUrl(image.key) });
    supplementImagesBySupplement.set(image.supplementId, list);
  }

  return {
    id: item.id,
    title:
      locale === "zh-tw"
        ? (item.titleZhTw ?? item.title)
        : locale === "en"
          ? (item.titleEn ?? item.title)
          : item.title,
    summary:
      locale === "zh-tw"
        ? (item.summaryZhTw ?? item.summary)
        : locale === "en"
          ? (item.summaryEn ?? item.summary)
          : item.summary,
    originalTitle: item.title,
    hasTranslations: Boolean(item.titleEn || item.titleZhTw),
    category: item.category as CategoryKey,
    region: item.region as RegionKey,
    yearStart: item.yearStart,
    yearEnd: item.yearEnd,
    content: item.content,
    coverImageUrl: item.coverImageKey
      ? publicImageUrl(item.coverImageKey)
      : null,
    coverIsAiGenerated: item.coverIsAiGenerated,
    status: item.status,
    mergedIntoId: item.mergedIntoId,
    aliases: aliasRows.map((row) => row.alias),
    tags: tagRows.map((row) => row.name),
    images: imageRows
      .filter((image) => image.key !== item.coverImageKey)
      .map((image) => ({ id: image.id, url: publicImageUrl(image.key) })),
    submitterBanned: Boolean(submitterRows[0]?.bannedAt),
    supplements: supplementRows.map(({ avatarKey, ...row }) => ({
      ...row,
      avatarUrl: avatarKey ? publicImageUrl(avatarKey) : null,
      images: supplementImagesBySupplement.get(row.id) ?? [],
    })),
    submitter: submitterRows[0]
      ? {
          id: submitterRows[0].id,
          username: submitterRows[0].username,
          deletedAt: submitterRows[0].deletedAt,
          avatarUrl: submitterRows[0].avatarKey
            ? publicImageUrl(submitterRows[0].avatarKey)
            : null,
          birthday: submitterRows[0].birthday,
        }
      : null,
  };
}
