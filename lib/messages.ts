import { and, count, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { userMessages, users } from "@/db/schema";

export type InboxMessage = {
  id: string;
  title: string;
  content: string;
  isBroadcast: boolean;
  readAt: Date | null;
  createdAt: Date;
};

export async function listUserMessages(
  userId: string,
  limit = 100,
): Promise<InboxMessage[]> {
  return db
    .select({
      id: userMessages.id,
      title: userMessages.title,
      content: userMessages.content,
      isBroadcast: userMessages.isBroadcast,
      readAt: userMessages.readAt,
      createdAt: userMessages.createdAt,
    })
    .from(userMessages)
    .where(eq(userMessages.userId, userId))
    .orderBy(desc(userMessages.createdAt))
    .limit(limit);
}

export async function countUnreadMessages(userId: string) {
  const [row] = await db
    .select({ total: count() })
    .from(userMessages)
    .where(
      and(eq(userMessages.userId, userId), isNull(userMessages.readAt)),
    );
  return Number(row?.total ?? 0);
}

export async function markMessageRead(userId: string, messageId: string) {
  const [updated] = await db
    .update(userMessages)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(userMessages.id, messageId),
        eq(userMessages.userId, userId),
        isNull(userMessages.readAt),
      ),
    )
    .returning({ id: userMessages.id });
  return Boolean(updated);
}

export async function markAllMessagesRead(userId: string) {
  const updated = await db
    .update(userMessages)
    .set({ readAt: new Date() })
    .where(
      and(eq(userMessages.userId, userId), isNull(userMessages.readAt)),
    )
    .returning({ id: userMessages.id });
  return updated.length;
}

export async function findMessageRecipient(username: string) {
  const [row] = await db
    .select({ id: users.id, username: users.username })
    .from(users)
    .where(
      and(
        sql`lower(${users.username}) = lower(${username})`,
        isNull(users.deletedAt),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function sendMessageToUser({
  userId,
  senderId,
  title,
  content,
  isBroadcast = false,
}: {
  userId: string;
  senderId: string;
  title: string;
  content: string;
  isBroadcast?: boolean;
}) {
  await db.insert(userMessages).values({
    userId,
    senderId,
    title,
    content,
    isBroadcast,
  });
}

export async function broadcastMessage({
  senderId,
  title,
  content,
}: {
  senderId: string;
  title: string;
  content: string;
}) {
  const recipients = await db
    .select({ id: users.id })
    .from(users)
    .where(and(isNull(users.deletedAt), isNull(users.bannedAt)));

  if (recipients.length === 0) return 0;

  await db.insert(userMessages).values(
    recipients.map((recipient) => ({
      userId: recipient.id,
      senderId,
      title,
      content,
      isBroadcast: true,
    })),
  );

  return recipients.length;
}
