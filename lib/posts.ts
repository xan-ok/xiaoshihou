import {
  and,
  count,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  notExists,
  notInArray,
  sql,
} from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { db } from "@/db";
import { postComments, postFavorites, postImages, postLikes, posts, users } from "@/db/schema";
import { publicImageUrl } from "./storage";

export type PostSort = "latest" | "hot";

export const POST_HOT_WEIGHTS = {
  views: 0.2,
  likes: 3,
  favorites: 4,
  comments: 5,
  offsetHours: 2,
  gravity: 1.5,
  recommendWindowDays: 14,
} as const;

export type PostAuthor = {
  id: string;
  username: string;
  deletedAt: Date | null;
  avatarUrl: string | null;
  birthday: string | null;
};

export type PostListItem = {
  id: string;
  title: string;
  excerpt: string;
  createdAt: Date;
  viewCount: number;
  likeCount: number;
  favoriteCount: number;
  commentCount: number;
  hotScore: number;
  coverImageUrl: string | null;
  imageCount: number;
  author: PostAuthor;
};

export type PostDetail = PostListItem & {
  content: string;
  status: string;
  authorBanned: boolean;
  images: { id: string; url: string }[];
  comments: {
    id: string;
    content: string;
    createdAt: Date;
    author: PostAuthor;
  }[];
};

export type RecommendedPosts = {
  posts: PostListItem[];
  isFallback: boolean;
};

function hotScoreExpression() {
  const weights = POST_HOT_WEIGHTS;
  return sql<number>`(
    (1
      + ${posts.viewCount} * ${sql.raw(String(weights.views))}
      + ${posts.likeCount} * ${sql.raw(String(weights.likes))}
      + ${posts.favoriteCount} * ${sql.raw(String(weights.favorites))}
      + ${posts.commentCount} * ${sql.raw(String(weights.comments))}
    )
    / power(
        extract(epoch from (now() - ${posts.createdAt})) / 3600
        + ${sql.raw(String(weights.offsetHours))},
        ${sql.raw(String(weights.gravity))}
      )
  )`;
}

function excerpt(content: string) {
  return content.replace(/\s+/g, " ").trim().slice(0, 140);
}

async function fetchPostRows(
  where: SQL | undefined,
  limit: number,
  offset = 0,
): Promise<PostListItem[]> {
  const hotScore = hotScoreExpression();
  const rows = await db
    .select({
      id: posts.id,
      title: posts.title,
      content: posts.content,
      createdAt: posts.createdAt,
      viewCount: posts.viewCount,
      likeCount: posts.likeCount,
      favoriteCount: posts.favoriteCount,
      commentCount: posts.commentCount,
      hotScore,
      authorId: users.id,
      username: users.username,
      deletedAt: users.deletedAt,
      avatarKey: users.avatarKey,
      birthday: users.birthday,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(and(where, isNull(users.bannedAt)))
    .orderBy(desc(hotScore), desc(posts.createdAt))
    .limit(limit)
    .offset(offset);

  const ids = rows.map((row) => row.id);
  const imageRows =
    ids.length > 0
      ? await db
          .select({ postId: postImages.postId, key: postImages.key })
          .from(postImages)
          .where(inArray(postImages.postId, ids))
          .orderBy(postImages.postId, postImages.sortOrder)
      : [];

  const imagesByPost = new Map<string, string[]>();
  for (const image of imageRows) {
    const list = imagesByPost.get(image.postId) ?? [];
    list.push(image.key);
    imagesByPost.set(image.postId, list);
  }

  return rows.map((row) => {
    const keys = imagesByPost.get(row.id) ?? [];
    return {
      id: row.id,
      title: row.title,
      excerpt: excerpt(row.content),
      createdAt: row.createdAt,
      viewCount: row.viewCount,
      likeCount: row.likeCount,
      favoriteCount: row.favoriteCount,
      commentCount: row.commentCount,
      hotScore: Number(row.hotScore ?? 0),
      coverImageUrl: keys[0] ? publicImageUrl(keys[0]) : null,
      imageCount: keys.length,
      author: {
        id: row.authorId,
        username: row.username,
        deletedAt: row.deletedAt,
        avatarUrl: row.avatarKey ? publicImageUrl(row.avatarKey) : null,
        birthday: row.birthday,
      },
    };
  });
}

export async function listPosts({
  sort = "latest",
  page = 1,
  pageSize = 12,
}: {
  sort?: PostSort;
  page?: number;
  pageSize?: number;
}) {
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(30, Math.max(1, pageSize));
  const visibility = and(
    eq(posts.status, "visible"),
    notExists(
      db
        .select({ one: sql`1` })
        .from(users)
        .where(
          and(eq(users.id, posts.authorId), isNotNull(users.bannedAt)),
        ),
    ),
  );

  const [{ total }] = await db
    .select({ total: count() })
    .from(posts)
    .where(visibility);

  let rows: PostListItem[];
  if (sort === "hot") {
    rows = await fetchPostRows(
      visibility,
      safePageSize,
      (safePage - 1) * safePageSize,
    );
  } else {
    const latestRows = await db
      .select({
        id: posts.id,
        createdAt: posts.createdAt,
      })
      .from(posts)
      .where(visibility)
      .orderBy(desc(posts.createdAt))
      .limit(safePageSize)
      .offset((safePage - 1) * safePageSize);
    const latestIds = latestRows.map((row) => row.id);

    if (latestIds.length === 0) {
      rows = [];
    } else {
      const hotScore = hotScoreExpression();
      const detailRows = await db
        .select({
          id: posts.id,
          title: posts.title,
          content: posts.content,
          createdAt: posts.createdAt,
          viewCount: posts.viewCount,
          likeCount: posts.likeCount,
          favoriteCount: posts.favoriteCount,
          commentCount: posts.commentCount,
          hotScore,
          authorId: users.id,
          username: users.username,
          deletedAt: users.deletedAt,
          avatarKey: users.avatarKey,
          birthday: users.birthday,
        })
        .from(posts)
        .innerJoin(users, eq(posts.authorId, users.id))
        .where(and(inArray(posts.id, latestIds), isNull(users.bannedAt)));

      const byId = new Map(detailRows.map((row) => [row.id, row]));
      const ordered = latestIds
        .map((id) => byId.get(id))
        .filter((row): row is NonNullable<typeof row> => Boolean(row));

      const imageRows = await db
        .select({ postId: postImages.postId, key: postImages.key })
        .from(postImages)
        .where(inArray(postImages.postId, latestIds))
        .orderBy(postImages.postId, postImages.sortOrder);
      const imagesByPost = new Map<string, string[]>();
      for (const image of imageRows) {
        const list = imagesByPost.get(image.postId) ?? [];
        list.push(image.key);
        imagesByPost.set(image.postId, list);
      }

      rows = ordered.map((row) => {
        const keys = imagesByPost.get(row.id) ?? [];
        return {
          id: row.id,
          title: row.title,
          excerpt: excerpt(row.content),
          createdAt: row.createdAt,
          viewCount: row.viewCount,
          likeCount: row.likeCount,
          favoriteCount: row.favoriteCount,
          commentCount: row.commentCount,
          hotScore: Number(row.hotScore ?? 0),
          coverImageUrl: keys[0] ? publicImageUrl(keys[0]) : null,
          imageCount: keys.length,
          author: {
            id: row.authorId,
            username: row.username,
            deletedAt: row.deletedAt,
            avatarUrl: row.avatarKey ? publicImageUrl(row.avatarKey) : null,
            birthday: row.birthday,
          },
        };
      });
    }
  }

  return {
    posts: rows,
    pagination: {
      page: safePage,
      pageSize: safePageSize,
      total: Number(total ?? 0),
      totalPages: Math.max(1, Math.ceil(Number(total ?? 0) / safePageSize)),
    },
  };
}

export async function listRecommendedPosts(): Promise<RecommendedPosts> {
  const recent = await fetchPostRows(
    and(
      eq(posts.status, "visible"),
      gte(
        posts.createdAt,
        sql`now() - interval '${sql.raw(
          String(POST_HOT_WEIGHTS.recommendWindowDays),
        )} days'`,
      ),
    ),
    3,
  );

  if (recent.length >= 3) return { posts: recent, isFallback: false };

  const excludeIds = recent.map((post) => post.id);
  const remaining = 3 - recent.length;
  const fallbackWhere = excludeIds.length
    ? and(eq(posts.status, "visible"), notInArray(posts.id, excludeIds))
    : eq(posts.status, "visible");
  const fallback = await fetchPostRows(fallbackWhere, remaining);

  return {
    posts: [...recent, ...fallback],
    isFallback: fallback.length > 0,
  };
}

export async function getPostDetail(id: string): Promise<PostDetail | null> {
  const hotScore = hotScoreExpression();
  const [row] = await db
    .select({
      id: posts.id,
      title: posts.title,
      content: posts.content,
      status: posts.status,
      createdAt: posts.createdAt,
      viewCount: posts.viewCount,
      likeCount: posts.likeCount,
      favoriteCount: posts.favoriteCount,
      commentCount: posts.commentCount,
      hotScore,
      authorId: users.id,
      username: users.username,
      deletedAt: users.deletedAt,
      bannedAt: users.bannedAt,
      avatarKey: users.avatarKey,
      birthday: users.birthday,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(eq(posts.id, id))
    .limit(1);

  if (!row) return null;

  const [imageRows, commentRows] = await Promise.all([
    db
      .select({ id: postImages.id, key: postImages.key })
      .from(postImages)
      .where(eq(postImages.postId, id))
      .orderBy(postImages.sortOrder),
    db
      .select({
        id: postComments.id,
        content: postComments.content,
        createdAt: postComments.createdAt,
        authorId: users.id,
        username: users.username,
        deletedAt: users.deletedAt,
        avatarKey: users.avatarKey,
        birthday: users.birthday,
      })
      .from(postComments)
      .innerJoin(users, eq(postComments.userId, users.id))
      .where(
        and(
          eq(postComments.postId, id),
          eq(postComments.status, "visible"),
          isNull(users.bannedAt),
        ),
      )
      .orderBy(desc(postComments.createdAt))
      .limit(100),
  ]);

  return {
    id: row.id,
    title: row.title,
    content: row.content,
    status: row.status,
    authorBanned: Boolean(row.bannedAt),
    excerpt: excerpt(row.content),
    createdAt: row.createdAt,
    viewCount: row.viewCount,
    likeCount: row.likeCount,
    favoriteCount: row.favoriteCount,
    commentCount: row.commentCount,
    hotScore: Number(row.hotScore ?? 0),
    coverImageUrl: imageRows[0] ? publicImageUrl(imageRows[0].key) : null,
    imageCount: imageRows.length,
    images: imageRows.map((image) => ({
      id: image.id,
      url: publicImageUrl(image.key),
    })),
    author: {
      id: row.authorId,
      username: row.username,
      deletedAt: row.deletedAt,
      avatarUrl: row.avatarKey ? publicImageUrl(row.avatarKey) : null,
      birthday: row.birthday,
    },
    comments: commentRows.map((comment) => ({
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt,
      author: {
        id: comment.authorId,
        username: comment.username,
        deletedAt: comment.deletedAt,
        avatarUrl: comment.avatarKey
          ? publicImageUrl(comment.avatarKey)
          : null,
        birthday: comment.birthday,
      },
    })),
  };
}

export async function incrementPostView(id: string) {
  await db
    .update(posts)
    .set({ viewCount: sql`${posts.viewCount} + 1` })
    .where(eq(posts.id, id));
}

export async function isPostLiked(postId: string, userId: string) {
  const [row] = await db
    .select({ id: postLikes.id })
    .from(postLikes)
    .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)))
    .limit(1);
  return Boolean(row);
}

export async function isPostFavorited(postId: string, userId: string) {
  const [row] = await db
    .select({ id: postFavorites.id })
    .from(postFavorites)
    .where(
      and(eq(postFavorites.postId, postId), eq(postFavorites.userId, userId)),
    )
    .limit(1);
  return Boolean(row);
}

export async function setPostLike(
  postId: string,
  userId: string,
  liked: boolean,
) {
  return db.transaction(async (tx) => {
    let changed = false;
    if (liked) {
      const [inserted] = await tx
        .insert(postLikes)
        .values({ postId, userId })
        .onConflictDoNothing()
        .returning({ id: postLikes.id });
      if (inserted) {
        changed = true;
        await tx
          .update(posts)
          .set({ likeCount: sql`${posts.likeCount} + 1` })
          .where(eq(posts.id, postId));
      }
    } else {
      const [deleted] = await tx
        .delete(postLikes)
        .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)))
        .returning({ id: postLikes.id });
      if (deleted) {
        changed = true;
        await tx
          .update(posts)
          .set({ likeCount: sql`greatest(${posts.likeCount} - 1, 0)` })
          .where(eq(posts.id, postId));
      }
    }

    const [row] = await tx
      .select({ likeCount: posts.likeCount })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);
    return { liked, likeCount: row?.likeCount ?? 0, changed };
  });
}

export async function setPostFavorite(
  postId: string,
  userId: string,
  favorited: boolean,
) {
  return db.transaction(async (tx) => {
    let changed = false;
    if (favorited) {
      const [inserted] = await tx
        .insert(postFavorites)
        .values({ postId, userId })
        .onConflictDoNothing()
        .returning({ id: postFavorites.id });
      if (inserted) {
        changed = true;
        await tx
          .update(posts)
          .set({ favoriteCount: sql`${posts.favoriteCount} + 1` })
          .where(eq(posts.id, postId));
      }
    } else {
      const [deleted] = await tx
        .delete(postFavorites)
        .where(
          and(
            eq(postFavorites.postId, postId),
            eq(postFavorites.userId, userId),
          ),
        )
        .returning({ id: postFavorites.id });
      if (deleted) {
        changed = true;
        await tx
          .update(posts)
          .set({
            favoriteCount: sql`greatest(${posts.favoriteCount} - 1, 0)`,
          })
          .where(eq(posts.id, postId));
      }
    }

    const [row] = await tx
      .select({ favoriteCount: posts.favoriteCount })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);
    return {
      favorited,
      favoriteCount: row?.favoriteCount ?? 0,
      changed,
    };
  });
}

export async function addPostComment(
  postId: string,
  userId: string,
  content: string,
) {
  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(postComments)
      .values({ postId, userId, content })
      .returning({ id: postComments.id, createdAt: postComments.createdAt });
    await tx
      .update(posts)
      .set({ commentCount: sql`${posts.commentCount} + 1` })
      .where(eq(posts.id, postId));
    return created;
  });
}

export async function softDeletePost(postId: string, userId: string) {
  const [post] = await db
    .select({
      id: posts.id,
      authorId: posts.authorId,
      status: posts.status,
    })
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);

  if (!post || post.status === "deleted") return "not_found" as const;
  if (post.authorId !== userId) return "forbidden" as const;

  await db
    .update(posts)
    .set({ status: "deleted", updatedAt: new Date() })
    .where(eq(posts.id, postId));

  return "ok" as const;
}

export async function softDeletePostComment(
  commentId: string,
  userId: string,
) {
  return db.transaction(async (tx) => {
    const [comment] = await tx
      .select({
        id: postComments.id,
        postId: postComments.postId,
        userId: postComments.userId,
        status: postComments.status,
      })
      .from(postComments)
      .where(eq(postComments.id, commentId))
      .limit(1);

    if (!comment || comment.status === "deleted") {
      return { status: "not_found" as const, postId: comment?.postId ?? null };
    }
    if (comment.userId !== userId) {
      return { status: "forbidden" as const, postId: comment.postId };
    }

    await tx
      .update(postComments)
      .set({ status: "deleted" })
      .where(eq(postComments.id, commentId));

    if (comment.status === "visible") {
      await tx
        .update(posts)
        .set({ commentCount: sql`greatest(${posts.commentCount} - 1, 0)` })
        .where(eq(posts.id, comment.postId));
    }

    return { status: "ok" as const, postId: comment.postId };
  });
}

export async function listUserPosts(userId: string) {
  return db
    .select({
      id: posts.id,
      title: posts.title,
      status: posts.status,
      createdAt: posts.createdAt,
      viewCount: posts.viewCount,
      likeCount: posts.likeCount,
      favoriteCount: posts.favoriteCount,
      commentCount: posts.commentCount,
    })
    .from(posts)
    .where(eq(posts.authorId, userId))
    .orderBy(desc(posts.createdAt));
}

export async function listFavoritePosts(userId: string) {
  return db
    .select({
      id: posts.id,
      title: posts.title,
      createdAt: posts.createdAt,
      favoritedAt: postFavorites.createdAt,
      viewCount: posts.viewCount,
      likeCount: posts.likeCount,
      favoriteCount: posts.favoriteCount,
      commentCount: posts.commentCount,
      username: users.username,
      deletedAt: users.deletedAt,
    })
    .from(postFavorites)
    .innerJoin(posts, eq(postFavorites.postId, posts.id))
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(
      and(
        eq(postFavorites.userId, userId),
        eq(posts.status, "visible"),
        isNull(users.bannedAt),
      ),
    )
    .orderBy(desc(postFavorites.createdAt));
}
