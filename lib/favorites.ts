import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { itemFavorites, itemTags, items, tags } from "@/db/schema";
import type { CategoryKey } from "@/lib/categories";
import type { RegionKey } from "@/lib/regions";
import { publicImageUrl } from "@/lib/storage";

export type FavoriteItem = {
  id: string;
  title: string;
  category: CategoryKey;
  region: RegionKey;
  yearStart: number;
  yearEnd: number;
  summary: string | null;
  coverImageUrl: string | null;
  tags: string[];
  favoritedAt: Date;
};

export async function isItemFavorited(
  itemId: string,
  userId: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: itemFavorites.id })
    .from(itemFavorites)
    .where(
      and(eq(itemFavorites.itemId, itemId), eq(itemFavorites.userId, userId)),
    )
    .limit(1);

  return Boolean(row);
}

export async function setItemFavorite(
  itemId: string,
  userId: string,
  favorited: boolean,
): Promise<boolean> {
  if (favorited) {
    await db
      .insert(itemFavorites)
      .values({ itemId, userId })
      .onConflictDoNothing();
  } else {
    await db
      .delete(itemFavorites)
      .where(
        and(eq(itemFavorites.itemId, itemId), eq(itemFavorites.userId, userId)),
      );
  }

  return favorited;
}

export async function listFavoriteItems(
  userId: string,
): Promise<FavoriteItem[]> {
  const rows = await db
    .select({
      id: items.id,
      title: items.title,
      category: items.category,
      region: items.region,
      yearStart: items.yearStart,
      yearEnd: items.yearEnd,
      summary: items.summary,
      coverImageKey: items.coverImageKey,
      favoritedAt: itemFavorites.createdAt,
    })
    .from(itemFavorites)
    .innerJoin(items, eq(itemFavorites.itemId, items.id))
    .where(
      and(
        eq(itemFavorites.userId, userId),
        eq(items.status, "published"),
        isNull(items.mergedIntoId),
      ),
    )
    .orderBy(desc(itemFavorites.createdAt));

  const ids = rows.map((row) => row.id);
  const tagRows =
    ids.length > 0
      ? await db
          .select({ itemId: itemTags.itemId, name: tags.name })
          .from(itemTags)
          .innerJoin(tags, eq(itemTags.tagId, tags.id))
          .where(inArray(itemTags.itemId, ids))
      : [];

  const tagsByItem = new Map<string, string[]>();
  for (const row of tagRows) {
    const list = tagsByItem.get(row.itemId) ?? [];
    list.push(row.name);
    tagsByItem.set(row.itemId, list);
  }

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category as CategoryKey,
    region: row.region as RegionKey,
    yearStart: row.yearStart,
    yearEnd: row.yearEnd,
    summary: row.summary,
    coverImageUrl: row.coverImageKey ? publicImageUrl(row.coverImageKey) : null,
    tags: tagsByItem.get(row.id) ?? [],
    favoritedAt: row.favoritedAt,
  }));
}
