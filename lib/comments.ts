import { and, count, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { commentImages, comments, items, users } from "@/db/schema";
import { publicImageUrl } from "@/lib/storage";

export const COMMENT_PAGE_SIZE = 10;

export type CommentImageItem = {
  id: string;
  url: string;
};

export type CommentItem = {
  id: string;
  content: string;
  createdAt: Date;
  username: string;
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
    .where(and(eq(comments.itemId, itemId), eq(comments.status, "visible")));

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
      username: users.username,
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .where(and(eq(comments.itemId, itemId), eq(comments.status, "visible")))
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
