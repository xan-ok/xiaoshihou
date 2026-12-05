import { and, avg, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { itemRatings } from "@/db/schema";

export type RatingSummary = {
  average: number;
  count: number;
};

export async function getItemRatingSummary(
  itemId: string,
): Promise<RatingSummary> {
  const [row] = await db
    .select({ average: avg(itemRatings.score), total: count() })
    .from(itemRatings)
    .where(eq(itemRatings.itemId, itemId));

  return {
    average: row?.average ? Number(row.average) : 0,
    count: Number(row?.total ?? 0),
  };
}

export async function getUserRating(
  itemId: string,
  userId: string,
): Promise<number | null> {
  const [row] = await db
    .select({ score: itemRatings.score })
    .from(itemRatings)
    .where(and(eq(itemRatings.itemId, itemId), eq(itemRatings.userId, userId)))
    .limit(1);

  return row?.score ?? null;
}

export async function rateItem(
  itemId: string,
  userId: string,
  score: number,
): Promise<RatingSummary> {
  await db
    .insert(itemRatings)
    .values({ itemId, userId, score })
    .onConflictDoUpdate({
      target: [itemRatings.itemId, itemRatings.userId],
      set: { score, updatedAt: new Date() },
    });

  return getItemRatingSummary(itemId);
}

export async function getRatingSummaries(
  itemIds: string[],
): Promise<Map<string, RatingSummary>> {
  if (itemIds.length === 0) return new Map();

  const rows = await db
    .select({
      itemId: itemRatings.itemId,
      average: avg(itemRatings.score),
      total: count(),
    })
    .from(itemRatings)
    .where(inArray(itemRatings.itemId, itemIds))
    .groupBy(itemRatings.itemId);

  return new Map(
    rows.map((row) => [
      row.itemId,
      {
        average: row.average ? Number(row.average) : 0,
        count: Number(row.total ?? 0),
      },
    ]),
  );
}
