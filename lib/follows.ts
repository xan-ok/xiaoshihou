import { and, desc, eq, gte, inArray, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { follows, items, notifications, users } from "@/db/schema";
import {
  categoryLabel,
  DECADES,
  isCategoryKey,
  parseDecade,
  type CategoryKey,
} from "@/lib/categories";
import type { Locale } from "@/lib/i18n/config";
import { createNotification, type NotificationType } from "@/lib/notifications";

export const FOLLOW_TARGET_TYPES = ["item", "category", "decade"] as const;

export type FollowTargetType = (typeof FOLLOW_TARGET_TYPES)[number];

export type FollowListItem = {
  id: string;
  targetType: FollowTargetType;
  targetKey: string;
  title: string;
  subtitle: string;
  href: string | null;
  available: boolean;
  createdAt: Date;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function localizeItem(item: {
  title: string;
  titleEn: string | null;
  titleZhTw: string | null;
}) {
  return {
    title: item.title,
    titleEn: item.titleEn,
    titleZhTw: item.titleZhTw,
  };
}

function itemTitle(
  item: {
    title: string;
    titleEn: string | null;
    titleZhTw: string | null;
  },
  locale: Locale,
) {
  if (locale === "zh-tw") return item.titleZhTw ?? item.title;
  if (locale === "en") return item.titleEn ?? item.title;
  return item.title;
}

export function isFollowTargetType(
  value: string | null | undefined,
): value is FollowTargetType {
  return (FOLLOW_TARGET_TYPES as readonly string[]).includes(value ?? "");
}

/** 把外部传入的对象 key 规范成数据库中的形式；不合法返回 null。 */
export function normalizeFollowKey(
  targetType: FollowTargetType,
  targetKey: string,
): string | null {
  const key = targetKey.trim();

  if (targetType === "item") {
    return UUID_PATTERN.test(key) ? key.toLowerCase() : null;
  }
  if (targetType === "category") {
    return isCategoryKey(key) ? key : null;
  }

  const decade = parseDecade(key);
  return decade === undefined ? null : String(decade);
}

export function decadeLabel(key: string) {
  return `${key}s`;
}

/** 条目年代区间覆盖到的年代段，用于给追更年代的读者发通知。 */
export function decadesForRange(yearStart: number, yearEnd: number) {
  const matched = DECADES.filter(
    (decade) => yearStart <= decade + 9 && yearEnd >= decade,
  ).map(String);

  if (matched.length > 0) return matched;

  const fallback = Math.floor(yearStart / 10) * 10;
  return fallback >= 1900 && fallback <= 2000 ? [String(fallback)] : [];
}

export async function setFollow(
  userId: string,
  targetType: FollowTargetType,
  targetKey: string,
  following: boolean,
) {
  if (following) {
    await db
      .insert(follows)
      .values({ userId, targetType, targetKey })
      .onConflictDoNothing();
  } else {
    await db
      .delete(follows)
      .where(
        and(
          eq(follows.userId, userId),
          eq(follows.targetType, targetType),
          eq(follows.targetKey, targetKey),
        ),
      );
  }

  return following;
}

export async function isFollowing(
  userId: string,
  targetType: FollowTargetType,
  targetKey: string,
) {
  const [row] = await db
    .select({ id: follows.id })
    .from(follows)
    .where(
      and(
        eq(follows.userId, userId),
        eq(follows.targetType, targetType),
        eq(follows.targetKey, targetKey),
      ),
    )
    .limit(1);

  return Boolean(row);
}

export async function listUserFollows(
  userId: string,
  locale: Locale,
): Promise<FollowListItem[]> {
  const rows = await db
    .select({
      id: follows.id,
      targetType: follows.targetType,
      targetKey: follows.targetKey,
      createdAt: follows.createdAt,
    })
    .from(follows)
    .where(eq(follows.userId, userId))
    .orderBy(desc(follows.createdAt));

  const itemKeys = rows
    .filter((row) => row.targetType === "item")
    .map((row) => row.targetKey);
  const itemRows =
    itemKeys.length > 0
      ? await db
          .select({
            id: items.id,
            title: items.title,
            titleEn: items.titleEn,
            titleZhTw: items.titleZhTw,
            category: items.category,
            yearStart: items.yearStart,
            yearEnd: items.yearEnd,
            status: items.status,
            mergedIntoId: items.mergedIntoId,
          })
          .from(items)
          .where(inArray(items.id, itemKeys))
      : [];
  const itemMap = new Map(itemRows.map((item) => [item.id, item]));

  return rows.map((row) => {
    if (row.targetType === "category") {
      const valid = isCategoryKey(row.targetKey);
      const label = valid
        ? categoryLabel(row.targetKey as CategoryKey, locale)
        : row.targetKey;
      return {
        ...row,
        title: label,
        subtitle: locale === "zh-tw" ? "分類" : locale === "en" ? "Category" : "分类",
        href: valid ? `/category/${row.targetKey}` : null,
        available: valid,
      };
    }

    if (row.targetType === "decade") {
      return {
        ...row,
        title: decadeLabel(row.targetKey),
        subtitle:
          locale === "zh-tw" ? "年代" : locale === "en" ? "Decade" : "年代",
        href: `/search?decade=${encodeURIComponent(row.targetKey)}`,
        available: true,
      };
    }

    const item = itemMap.get(row.targetKey);
    const available = Boolean(
      item && item.status === "published" && !item.mergedIntoId,
    );
    const title = item
      ? itemTitle(localizeItem(item), locale)
      : row.targetKey.slice(0, 8);
    const years = item
      ? item.yearStart === item.yearEnd
        ? String(item.yearStart)
        : `${item.yearStart}–${item.yearEnd}`
      : "";

    return {
      ...row,
      title,
      subtitle: [item ? categoryLabel(item.category as CategoryKey, locale) : "", years]
        .filter(Boolean)
        .join(" · "),
      href: item ? `/item/${row.targetKey}` : null,
      available,
    };
  });
}

function startOfShanghaiDay(now = new Date()) {
  const utc8 = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const start = Date.UTC(
    utc8.getUTCFullYear(),
    utc8.getUTCMonth(),
    utc8.getUTCDate(),
  );
  return new Date(start - 8 * 60 * 60 * 1000);
}

/** 同一对象每天最多一条追更通知，避免一次上架多件时刷屏。 */
async function hasFollowNotificationToday(
  userId: string,
  type: NotificationType,
  where: { targetId?: string; followKey?: string },
) {
  const conditions = [
    eq(notifications.userId, userId),
    eq(notifications.type, type),
    gte(notifications.createdAt, startOfShanghaiDay()),
  ];

  if (where.targetId) {
    conditions.push(eq(notifications.targetId, where.targetId));
  }
  if (where.followKey) {
    conditions.push(
      sql`${notifications.params}->>'followKey' = ${where.followKey}`,
    );
  }

  const [row] = await db
    .select({ id: notifications.id })
    .from(notifications)
    .where(and(...conditions))
    .limit(1);

  return Boolean(row);
}

/**
 * 同一条补充只提醒一次。兼容旧版本在提交时就写入、params 中没有 supplementId
 * 的追更通知：若该通知晚于补充提交时间产生，则视为这条补充已提醒过。
 */
async function hasFollowNotificationForSupplement(
  userId: string,
  itemId: string,
  supplementId: string,
  supplementCreatedAt: Date,
) {
  const [row] = await db
    .select({ id: notifications.id })
    .from(notifications)
    .where(
      and(
        eq(notifications.userId, userId),
        eq(notifications.type, "follow_item_supplement"),
        eq(notifications.targetId, itemId),
        or(
          sql`${notifications.params}->>'supplementId' = ${supplementId}`,
          and(
            gte(notifications.createdAt, supplementCreatedAt),
            sql`${notifications.params}->>'supplementId' is null`,
          ),
        ),
      ),
    )
    .limit(1);

  return Boolean(row);
}

async function listFollowerIds(
  targetType: FollowTargetType,
  targetKey: string,
) {
  const rows = await db
    .select({ userId: follows.userId })
    .from(follows)
    .innerJoin(users, eq(follows.userId, users.id))
    .where(
      and(
        eq(follows.targetType, targetType),
        eq(follows.targetKey, targetKey),
        isNull(users.bannedAt),
        isNull(users.deletedAt),
      ),
    );

  return [...new Set(rows.map((row) => row.userId))];
}

async function safeNotify(input: Parameters<typeof createNotification>[0]) {
  try {
    await createNotification(input);
  } catch (error) {
    console.error("[follows] 追更通知创建失败", error);
  }
}

/** 关注了条目的用户：补充审核通过后通知，每个条目每天最多一条。 */
export async function notifyFollowersOnItemSupplement(input: {
  itemId: string;
  itemCreatorId: string;
  supplementId: string;
  supplementAuthorId: string;
  supplementCreatedAt: Date;
  actorId: string;
}) {
  const followers = await listFollowerIds("item", input.itemId);

  for (const userId of followers) {
    // 自己的操作、条目作者（已有 item_supplement 通知）、补充作者不重复打扰。
    if (
      userId === input.actorId ||
      userId === input.itemCreatorId ||
      userId === input.supplementAuthorId
    ) {
      continue;
    }
    if (
      await hasFollowNotificationToday(userId, "follow_item_supplement", {
        targetId: input.itemId,
      })
    ) {
      continue;
    }
    if (
      await hasFollowNotificationForSupplement(
        userId,
        input.itemId,
        input.supplementId,
        input.supplementCreatedAt,
      )
    ) {
      continue;
    }

    await safeNotify({
      userId,
      type: "follow_item_supplement",
      actorId: input.actorId,
      targetType: "item",
      targetId: input.itemId,
      params: { itemId: input.itemId, supplementId: input.supplementId },
    });
  }
}

/** 关注了分类或年代段的用户：条目首次上架时通知，同一对象每天最多一条。 */
export async function notifyFollowersOnItemPublished(input: {
  itemId: string;
  itemCreatorId: string;
  category: string;
  yearStart: number;
  yearEnd: number;
  actorId: string;
}) {
  const categoryFollowers = await listFollowerIds("category", input.category);

  for (const userId of categoryFollowers) {
    if (userId === input.itemCreatorId || userId === input.actorId) continue;
    if (
      await hasFollowNotificationToday(userId, "follow_category_item", {
        followKey: input.category,
      })
    ) {
      continue;
    }

    await safeNotify({
      userId,
      type: "follow_category_item",
      actorId: input.actorId,
      targetType: "item",
      targetId: input.itemId,
      params: {
        itemId: input.itemId,
        followScope: "category",
        followKey: input.category,
      },
    });
  }

  for (const decade of decadesForRange(input.yearStart, input.yearEnd)) {
    const decadeFollowers = await listFollowerIds("decade", decade);

    for (const userId of decadeFollowers) {
      if (userId === input.itemCreatorId || userId === input.actorId) continue;
      if (
        await hasFollowNotificationToday(userId, "follow_decade_item", {
          followKey: decade,
        })
      ) {
        continue;
      }

      await safeNotify({
        userId,
        type: "follow_decade_item",
        actorId: input.actorId,
        targetType: "item",
        targetId: input.itemId,
        params: {
          itemId: input.itemId,
          followScope: "decade",
          followKey: decade,
        },
      });
    }
  }
}
