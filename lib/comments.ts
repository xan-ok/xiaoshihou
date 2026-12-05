import { and, count, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { commentImages, comments, items, users } from "@/db/schema";
import { publicImageUrl, deleteStoredImage } from "@/lib/storage";

export const COMMENT_PAGE_SIZE = 10;

export type CommentImageItem = {
  id: string;
  url: string;
};

export type CommentItem = {
  id: string;
  content: string;
  createdAt: Date;
  userId: string;
  username: string;
  deletedAt: Date | null;
  images: CommentImageItem[];
};

export type CommentPage = {
  comments: CommentItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export async function listComments(
  itemId: string,
  requestedPage = 1,
): Promise<CommentPage> {
  const [countRow] = await db
    .select({ total: count() })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .where(
      and(
        eq(comments.itemId, itemId),
        eq(comments.status, "visible"),
        isNull(users.bannedAt),
      ),
    );

  const total = Number(countRow?.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / COMMENT_PAGE_SIZE));
  const page = Math.min(
    Math.max(1, Number.isFinite(requestedPage) ? requestedPage : 1),
    totalPages,
  );

  const rows = await db
    .select({
      id: comments.id,
      content: comments.content,
      createdAt: comments.createdAt,
      userId: comments.userId,
      username: users.username,
      deletedAt: users.deletedAt,
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .where(
      and(
        eq(comments.itemId, itemId),
        eq(comments.status, "visible"),
        isNull(users.bannedAt),
      ),
    )
    .orderBy(desc(comments.createdAt))
    .limit(COMMENT_PAGE_SIZE)
    .offset((page - 1) * COMMENT_PAGE_SIZE);

  const ids = rows.map((row) => row.id);
  const imageRows =
    ids.length > 0
      ? await db
          .select({
            id: commentImages.id,
            commentId: commentImages.commentId,
            key: commentImages.key,
          })
          .from(commentImages)
          .where(inArray(commentImages.commentId, ids))
          .orderBy(commentImages.sortOrder)
      : [];

  const imagesByComment = new Map<string, CommentImageItem[]>();
  for (const image of imageRows) {
    const list = imagesByComment.get(image.commentId) ?? [];
    list.push({ id: image.id, url: publicImageUrl(image.key) });
    imagesByComment.set(image.commentId, list);
  }

  return {
    comments: rows.map((row) => ({
      ...row,
      images: imagesByComment.get(row.id) ?? [],
    })),
    total,
    page,
    pageSize: COMMENT_PAGE_SIZE,
    totalPages,
  };
}

export async function adjustCommentCount(itemId: string, delta: 1 | -1) {
  await db
    .update(items)
    .set({
      commentCount: sql`greatest(${items.commentCount} + ${delta}, 0)`,
    })
    .where(eq(items.id, itemId));
}

export async function updateCommentStatus(
  id: string,
  status: "hidden" | "visible",
): Promise<"ok" | "not_found" | "deleted"> {
  const [comment] = await db
    .select({
      id: comments.id,
      itemId: comments.itemId,
      status: comments.status,
    })
    .from(comments)
    .where(eq(comments.id, id))
    .limit(1);

  if (!comment) return "not_found";
  if (comment.status === "deleted") return "deleted";
  if (comment.status === status) return "ok";

  await db.update(comments).set({ status }).where(eq(comments.id, id));

  if (comment.status === "visible" && status === "hidden") {
    await adjustCommentCount(comment.itemId, -1);
  } else if (comment.status === "hidden" && status === "visible") {
    await adjustCommentCount(comment.itemId, 1);
  }

  return "ok";
}

export async function softDeleteComment(
  id: string,
): Promise<"ok" | "not_found"> {
  const [comment] = await db
    .select({
      id: comments.id,
      itemId: comments.itemId,
      status: comments.status,
    })
    .from(comments)
    .where(eq(comments.id, id))
    .limit(1);

  if (!comment) return "not_found";
  if (comment.status === "deleted") return "ok";

  const images = await db
    .select({ key: commentImages.key })
    .from(commentImages)
    .where(eq(commentImages.commentId, id));

  await db.update(comments).set({ status: "deleted" }).where(eq(comments.id, id));

  if (comment.status === "visible") {
    await adjustCommentCount(comment.itemId, -1);
  }

  await db.delete(commentImages).where(eq(commentImages.commentId, id));
  await Promise.all(images.map((image) => deleteStoredImage(image.key)));

  return "ok";
}
