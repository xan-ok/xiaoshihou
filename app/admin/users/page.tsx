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
        <p className="eyebrow text-brick">USERS / 用户</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">用户</h2>
        <p className="mt-1 text-sm text-ink-muted">
          首版仅一个管理员账号；用户列表只读，不提供角色修改。
        </p>
      </div>

      <div className="space-y-3 sm:hidden">
        {userRows.map((user) => (
          <article
            key={user.id}
            className="border-2 border-ink bg-card p-4 shadow-hard-sm"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-bold text-ink">{user.username}</span>
              <span
                className={`border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${
                  user.role === "admin"
                    ? "bg-brick text-paper"
                    : "bg-paper-deep text-ink-muted"
                }`}
              >
                {user.role === "admin" ? "管理员" : "用户"}
              </span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-ink-muted">
              投稿 {itemCountMap.get(user.id) ?? 0} · 评论{" "}
              {commentCountMap.get(user.id) ?? 0} · 注册{" "}
              {formatDate(user.createdAt)}
            </p>
          </article>
        ))}
        {userRows.length === 0 ? (
          <p className="border-2 border-dashed border-ink bg-card/60 p-6 text-center text-sm text-ink-muted">
            暂无用户。
          </p>
        ) : null}
      </div>

      <div className="hidden overflow-x-auto border-[2.5px] border-ink bg-card shadow-hard-sm sm:block">
        <table className="table-ink min-w-[560px]">
          <thead>
            <tr>
              <th>用户名</th>
              <th>角色</th>
              <th>投稿 / 评论</th>
              <th>注册时间</th>
            </tr>
          </thead>
          <tbody>
            {userRows.map((user) => (
              <tr key={user.id}>
                <td className="font-bold text-ink">{user.username}</td>
                <td className="text-ink-muted">
                  {user.role === "admin" ? "管理员" : "用户"}
                </td>
                <td className="font-mono text-ink-muted">
                  {itemCountMap.get(user.id) ?? 0} /{" "}
                  {commentCountMap.get(user.id) ?? 0}
                </td>
                <td className="font-mono text-ink-muted">
                  {formatDate(user.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {userRows.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-ink-muted">
            暂无用户。
          </p>
        ) : null}
      </div>
    </div>
  );
}
