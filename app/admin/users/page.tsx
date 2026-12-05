import { count, desc } from "drizzle-orm";
import { banUserAction } from "@/app/admin/actions";
import { db } from "@/db";
import { comments, items, users } from "@/db/schema";

export const dynamic = "force-dynamic";

type AdminUsersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
  }).format(date);
}

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps) {
  const search = await searchParams;
  const updated = readParam(search.updated);
  const error = readParam(search.error);

  const [userRows, itemCounts, commentCounts] = await Promise.all([
    db
      .select({
        id: users.id,
        username: users.username,
        role: users.role,
        createdAt: users.createdAt,
        bannedAt: users.bannedAt,
        bannedReason: users.bannedReason,
        deletedAt: users.deletedAt,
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
          首版仅一个管理员账号；不提供角色修改。封禁后账号无法登录，公开内容隐藏；解封后恢复。
        </p>
      </div>

      {updated ? (
        <p role="status" className="notice notice-success">
          {updated === "ban" ? "用户已封禁" : "用户已解封"}。
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="notice notice-danger">
          操作失败：{error}
        </p>
      ) : null}

      <div className="space-y-3 sm:hidden">
        {userRows.map((user) => {
          const state = user.deletedAt
            ? { label: "已注销", className: "bg-paper-deep text-ink-muted" }
            : user.bannedAt
              ? { label: "已封禁", className: "bg-brick text-paper" }
              : user.role === "admin"
                ? { label: "管理员", className: "bg-brick text-paper" }
                : { label: "正常", className: "bg-moss text-paper" };

          return (
            <article
              key={user.id}
              className="border-2 border-ink bg-card p-4 shadow-hard-sm"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="break-all font-bold text-ink">
                  {user.username}
                </span>
                <span
                  className={`shrink-0 border-2 border-ink px-2 py-0.5 text-[10px] font-bold ${state.className}`}
                >
                  {state.label}
                </span>
              </div>
              <p className="mt-1 font-mono text-[10px] text-ink-muted">
                投稿 {itemCountMap.get(user.id) ?? 0} · 评论{" "}
                {commentCountMap.get(user.id) ?? 0} · 注册{" "}
                {formatDate(user.createdAt)}
              </p>
              {user.bannedReason ? (
                <p className="mt-1 text-xs text-ink-muted">
                  封禁原因：{user.bannedReason}
                </p>
              ) : null}
              <UserBanActions user={user} />
            </article>
          );
        })}
        {userRows.length === 0 ? (
          <p className="border-2 border-dashed border-ink bg-card/60 p-6 text-center text-sm text-ink-muted">
            暂无用户。
          </p>
        ) : null}
      </div>

      <div className="hidden overflow-x-auto border-[2.5px] border-ink bg-card shadow-hard-sm sm:block">
        <table className="table-ink min-w-[720px]">
          <thead>
            <tr>
              <th>用户名</th>
              <th>角色 / 状态</th>
              <th>投稿 / 评论</th>
              <th>注册时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {userRows.map((user) => (
              <tr key={user.id}>
                <td className="font-bold text-ink">
                  <span className="block max-w-48 break-all">
                    {user.username}
                  </span>
                  {user.bannedReason ? (
                    <span className="mt-1 block text-[10px] font-normal text-ink-muted">
                      {user.bannedReason}
                    </span>
                  ) : null}
                </td>
                <td className="text-ink-muted">
                  {user.role === "admin"
                    ? "管理员"
                    : user.deletedAt
                      ? "已注销"
                      : user.bannedAt
                        ? "已封禁"
                        : "普通用户"}
                </td>
                <td className="font-mono text-ink-muted">
                  {itemCountMap.get(user.id) ?? 0} /{" "}
                  {commentCountMap.get(user.id) ?? 0}
                </td>
                <td className="font-mono text-ink-muted">
                  {formatDate(user.createdAt)}
                </td>
                <td>
                  <UserBanActions user={user} horizontal />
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

function UserBanActions({
  user,
  horizontal = false,
}: {
  user: {
    id: string;
    username: string;
    role: string;
    bannedAt: Date | null;
    deletedAt: Date | null;
  };
  horizontal?: boolean;
}) {
  if (user.role === "admin" || user.deletedAt) {
    return <span className="text-[10px] text-ink-muted">不可操作</span>;
  }

  return (
    <div className={horizontal ? "flex flex-wrap gap-2" : "mt-3"}>
      {user.bannedAt ? (
        <form action={banUserAction.bind(null, user.id)}>
          <input type="hidden" name="action" value="unban" />
          <button type="submit" className="btn btn-ghost">
            解封
          </button>
        </form>
      ) : (
        <form
          action={banUserAction.bind(null, user.id)}
          className={horizontal ? "flex flex-wrap items-center gap-2" : "space-y-2"}
        >
          <input type="hidden" name="action" value="ban" />
          <input
            name="reason"
            maxLength={200}
            placeholder="封禁原因（可选）"
            aria-label={`封禁 ${user.username} 的原因`}
            className="field min-h-11 w-full text-xs sm:w-44"
          />
          <button type="submit" className="btn btn-danger">
            封禁
          </button>
        </form>
      )}
    </div>
  );
}
