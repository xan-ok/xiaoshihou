import { count, desc } from "drizzle-orm";
import { db } from "@/db";
import { comments, items, users } from "@/db/schema";

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
  }).format(date);
}

export default async function AdminUsersPage() {
  const [userRows, itemCounts, commentCounts] = await Promise.all([
    db
      .select({
        id: users.id,
        username: users.username,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt)),
    db
      .select({ userId: items.createdBy, total: count() })
      .from(items)
      .groupBy(items.createdBy),
    db
      .select({ userId: comments.userId, total: count() })
      .from(comments)
      .groupBy(comments.userId),
  ]);

  const itemCountMap = new Map(
    itemCounts.map((row) => [row.userId, Number(row.total)]),
  );
  const commentCountMap = new Map(
    commentCounts.map((row) => [row.userId, Number(row.total)]),
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl text-ink">用户</h2>
        <p className="mt-1 text-sm text-ink-muted">
          首版仅一个管理员账号；用户列表只读，不提供角色修改。
        </p>
      </div>
      <div className="space-y-3 sm:hidden">
        {userRows.map((user) => (
          <article
            key={user.id}
            className="rounded-xl border border-line bg-card p-4"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-medium text-ink">{user.username}</span>
              <span className="rounded-full border border-line px-2 py-0.5 text-xs text-ink-muted">
                {user.role === "admin" ? "管理员" : "用户"}
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              投稿 {itemCountMap.get(user.id) ?? 0} · 评论{" "}
              {commentCountMap.get(user.id) ?? 0} · 注册{" "}
              {formatDate(user.createdAt)}
            </p>
          </article>
        ))}
      </div>

      <div className="hidden overflow-x-auto rounded-xl border border-line bg-card sm:block">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-line bg-paper/70 text-xs text-ink-muted">
            <tr>
              <th className="px-4 py-3 font-medium">用户名</th>
              <th className="px-4 py-3 font-medium">角色</th>
              <th className="px-4 py-3 font-medium">投稿 / 评论</th>
              <th className="px-4 py-3 font-medium">注册时间</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {userRows.map((user) => (
              <tr key={user.id}>
                <td className="px-4 py-3 font-medium text-ink">
                  {user.username}
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  {user.role === "admin" ? "管理员" : "用户"}
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  {itemCountMap.get(user.id) ?? 0} /{" "}
                  {commentCountMap.get(user.id) ?? 0}
                </td>
                <td className="px-4 py-3 text-ink-muted">
                  {formatDate(user.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
