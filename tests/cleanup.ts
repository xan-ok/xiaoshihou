import "dotenv/config";
import postgres from "postgres";
import { TEST_USER_PREFIX } from "./test-users";

const databaseUrl =
  process.env.DATABASE_URL ?? "postgres://pb@localhost:5432/xiaoshihou_dev";

async function idsOf(
  sql: postgres.Sql,
  query: string,
  params: unknown[] = [],
): Promise<string[]> {
  const rows = await sql.unsafe<{ id: string }[]>(query, params as never[]);
  return rows.map((row) => row.id);
}

/**
 * 删除所有以 e2e_ 开头的测试账号及其产生的内容、反馈、站内信和举报。
 * 只清理测试前缀数据，不触碰种子内容与管理员账号。
 */
export async function cleanupTestData() {
  const sql = postgres(databaseUrl, { max: 1, onnotice: () => {} });

  try {
    const prefix = `${TEST_USER_PREFIX}%`;
    const userIds = await idsOf(
      sql,
      "select id from users where username like $1",
      [prefix],
    );

    if (userIds.length === 0) {
      await sql`
        delete from feedback
        where contact_email like ${prefix}
           or content like 'E2E %'
      `;
      return;
    }

    const itemIds = await idsOf(
      sql,
      "select id from items where created_by = any($1::uuid[])",
      [userIds],
    );
    const postIds = await idsOf(
      sql,
      "select id from posts where author_id = any($1::uuid[])",
      [userIds],
    );
    const commentIds = await idsOf(
      sql,
      `select id from comments
       where user_id = any($1::uuid[])
          or item_id = any($2::uuid[])`,
      [userIds, itemIds],
    );
    const postCommentIds = await idsOf(
      sql,
      `select id from post_comments
       where user_id = any($1::uuid[])
          or post_id = any($2::uuid[])`,
      [userIds, postIds],
    );
    const supplementIds = await idsOf(
      sql,
      "select id from supplements where user_id = any($1::uuid[])",
      [userIds],
    );

    const targetIds = [
      ...userIds,
      ...itemIds,
      ...postIds,
      ...commentIds,
      ...postCommentIds,
      ...supplementIds,
    ];

    await sql`
      delete from notifications
      where user_id = any(${userIds}::uuid[])
         or actor_id = any(${userIds}::uuid[])
         or target_id = any(${targetIds}::uuid[])
    `;

    await sql`
      delete from reports
      where reporter_id = any(${userIds}::uuid[])
         or target_id = any(${targetIds}::uuid[])
    `;

    await sql`
      delete from feedback
      where user_id = any(${userIds}::uuid[])
         or contact_email like ${prefix}
         or content like 'E2E %'
    `;

    await sql`
      delete from user_messages
      where user_id = any(${userIds}::uuid[])
         or title like 'E2E %'
    `;
    await sql`
      delete from post_likes
      where user_id = any(${userIds}::uuid[])
         or post_id = any(${postIds}::uuid[])
    `;
    await sql`
      delete from post_favorites
      where user_id = any(${userIds}::uuid[])
         or post_id = any(${postIds}::uuid[])
    `;
    await sql`delete from post_comments where id = any(${postCommentIds}::uuid[])`;
    await sql`delete from posts where id = any(${postIds}::uuid[])`;

    await sql`delete from comments where id = any(${commentIds}::uuid[])`;
    await sql`delete from supplements where id = any(${supplementIds}::uuid[])`;

    await sql`
      delete from item_ratings
      where user_id = any(${userIds}::uuid[])
         or item_id = any(${itemIds}::uuid[])
    `;
    await sql`
      delete from item_favorites
      where user_id = any(${userIds}::uuid[])
         or item_id = any(${itemIds}::uuid[])
    `;
    await sql`delete from items where id = any(${itemIds}::uuid[])`;

    await sql`delete from sessions where user_id = any(${userIds}::uuid[])`;
    await sql`delete from users where id = any(${userIds}::uuid[])`;
  } finally {
    await sql.end({ timeout: 5 });
  }
}
