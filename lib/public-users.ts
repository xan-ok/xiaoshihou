import {
  and,
  count,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  sql,
} from "drizzle-orm";
import { db } from "@/db";
import { items, supplements, users } from "@/db/schema";
import { publicImageUrl } from "./storage";
import { getDecadeTag } from "./user-badges";
import type { Locale } from "./i18n/config";

export async function getApprovedCounts(userIds: string[]) {
  const ids = [...new Set(userIds.filter(Boolean))];
  const result = new Map<string, number>();
  if (ids.length === 0) return result;

  const rows = await db
    .select({ userId: items.createdBy, total: count() })
    .from(items)
    .where(
      and(
        inArray(items.createdBy, ids),
        isNotNull(items.approvedAt),
        isNull(items.mergedIntoId),
      ),
    )
    .groupBy(items.createdBy);

  for (const row of rows) result.set(row.userId, Number(row.total));
  return result;
}

export async function getUserApprovedCount(userId: string) {
  const counts = await getApprovedCounts([userId]);
  return counts.get(userId) ?? 0;
}

export type PublicProfile = {
  id: string;
  username: string;
  bio: string | null;
  avatarUrl: string | null;
  joinedAt: Date;
  decadeTag: ReturnType<typeof getDecadeTag>;
  approvedCount: number;
  supplementCount: number;
  supplements: {
    id: string;
    content: string;
    createdAt: Date;
    itemId: string;
    itemTitle: string;
  }[];
};

export async function getPublicProfile(
  username: string,
  locale: Locale = "zh-cn",
): Promise<PublicProfile | null> {
  const [user] = await db
    .select({
      id: users.id,
      username: users.username,
      bio: users.bio,
      avatarKey: users.avatarKey,
      birthday: users.birthday,
      createdAt: users.createdAt,
      bannedAt: users.bannedAt,
      deletedAt: users.deletedAt,
    })
    .from(users)
    .where(sql`lower(${users.username}) = lower(${username})`)
    .limit(1);

  if (!user || user.bannedAt || user.deletedAt) return null;

  const [approvedCount, supplementCount, supplementRows] = await Promise.all([
    getUserApprovedCount(user.id),
    db
      .select({ total: count() })
      .from(supplements)
      .innerJoin(items, eq(supplements.itemId, items.id))
      .where(
        and(
          eq(supplements.userId, user.id),
          eq(supplements.status, "visible"),
          eq(items.status, "published"),
          isNull(items.mergedIntoId),
        ),
      )
      .then((rows) => Number(rows[0]?.total ?? 0)),
    db
      .select({
        id: supplements.id,
        content: supplements.content,
        createdAt: supplements.createdAt,
        itemId: items.id,
        itemTitle: items.title,
        itemTitleEn: items.titleEn,
        itemTitleZhTw: items.titleZhTw,
      })
      .from(supplements)
      .innerJoin(items, eq(supplements.itemId, items.id))
      .where(
        and(
          eq(supplements.userId, user.id),
          eq(supplements.status, "visible"),
          eq(items.status, "published"),
          isNull(items.mergedIntoId),
        ),
      )
      .orderBy(desc(supplements.createdAt))
      .limit(50),
  ]);

  return {
    id: user.id,
    username: user.username,
    bio: user.bio,
    avatarUrl: user.avatarKey ? publicImageUrl(user.avatarKey) : null,
    joinedAt: user.createdAt,
    decadeTag: getDecadeTag(user.birthday, locale),
    approvedCount,
    supplementCount,
    supplements: supplementRows.map(
      ({ itemTitleEn, itemTitleZhTw, ...row }) => ({
        ...row,
        itemTitle:
          locale === "zh-tw"
            ? (itemTitleZhTw ?? row.itemTitle)
            : locale === "en"
              ? (itemTitleEn ?? row.itemTitle)
              : row.itemTitle,
      }),
    ),
  };
}
