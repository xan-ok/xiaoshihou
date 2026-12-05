import { count, desc } from "drizzle-orm";
import { banUserAction } from "@/lib/admin-actions";
import { db } from "@/db";
import { comments, items, users } from "@/db/schema";
import type { Locale } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

type AdminUsersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const COPY = {
  "zh-cn": {
    eyebrow: "USERS / 用户",
    title: "用户",
    intro:
      "首版仅一个管理员账号；不提供角色修改。封禁后账号无法登录，公开内容隐藏；解封后恢复。",
    updatedBan: "用户已封禁",
    updatedUnban: "用户已解封",
    errorPrefix: "操作失败：",
    errorId: "用户 ID 不合法",
    errorAction: "操作不合法",
    errorNotFound: "用户不存在",
    submissions: "投稿",
    comments: "评论",
    registered: "注册",
    bannedReason: "封禁原因：",
    username: "用户名",
    roleStatus: "角色 / 状态",
    stats: "投稿 / 评论",
    registeredAt: "注册时间",
    actions: "操作",
    admin: "管理员",
    deleted: "已注销",
    banned: "已封禁",
    normal: "普通用户",
    normalShort: "正常",
    noActions: "不可操作",
    unban: "解封",
    ban: "封禁",
    reasonPlaceholder: "封禁原因（可选）",
    reasonAria: "封禁 {name} 的原因",
    empty: "暂无用户。",
  },
  "zh-tw": {
    eyebrow: "USERS / 使用者",
    title: "使用者",
    intro:
      "首版僅一個管理員帳號；不提供角色修改。封禁後帳號無法登入，公開內容隱藏；解封後恢復。",
    updatedBan: "使用者已封禁",
    updatedUnban: "使用者已解封",
    errorPrefix: "操作失敗：",
    errorId: "使用者 ID 不合法",
    errorAction: "操作不合法",
    errorNotFound: "使用者不存在",
    submissions: "投稿",
    comments: "評論",
    registered: "註冊",
    bannedReason: "封禁原因：",
    username: "使用者名稱",
    roleStatus: "角色 / 狀態",
    stats: "投稿 / 評論",
    registeredAt: "註冊時間",
    actions: "操作",
    admin: "管理員",
    deleted: "已註銷",
    banned: "已封禁",
    normal: "一般使用者",
    normalShort: "正常",
    noActions: "無法操作",
    unban: "解封",
    ban: "封禁",
    reasonPlaceholder: "封禁原因（可選）",
    reasonAria: "封禁 {name} 的原因",
    empty: "暫無使用者。",
  },
  en: {
    eyebrow: "USERS",
    title: "Users",
    intro:
      "The first version has a single admin account and no role editing. Banning blocks login and hides public content; unbanning restores it.",
    updatedBan: "User banned",
    updatedUnban: "User unbanned",
    errorPrefix: "Action failed: ",
    errorId: "Invalid user ID",
    errorAction: "Invalid action",
    errorNotFound: "User not found",
    submissions: "Entries",
    comments: "Comments",
    registered: "Joined",
    bannedReason: "Ban reason: ",
    username: "Username",
    roleStatus: "Role / Status",
    stats: "Entries / Comments",
    registeredAt: "Joined",
    actions: "Actions",
    admin: "Admin",
    deleted: "Deleted",
    banned: "Banned",
    normal: "User",
    normalShort: "Active",
    noActions: "No actions",
    unban: "Unban",
    ban: "Ban",
    reasonPlaceholder: "Ban reason (optional)",
    reasonAria: "Reason for banning {name}",
    empty: "No users yet.",
  },
} as const;

const INTL_LOCALE: Record<Locale, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  en: "en-US",
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "medium",
  }).format(date);
}

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

type Copy = (typeof COPY)[Locale];

function errorText(code: string, copy: Copy) {
  if (code === "id") return copy.errorId;
  if (code === "action") return copy.errorAction;
  if (code === "notfound") return copy.errorNotFound;
  return code;
}

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps) {
  const [search, locale] = await Promise.all([searchParams, getLocale()]);
  const copy = COPY[locale];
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
        <p className="eyebrow text-brick">{copy.eyebrow}</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{copy.intro}</p>
      </div>

      {updated ? (
        <p role="status" className="notice notice-success">
          {updated === "ban" ? copy.updatedBan : copy.updatedUnban}
          {locale === "en" ? "." : "。"}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="notice notice-danger">
          {copy.errorPrefix}
          {errorText(error, copy)}
        </p>
      ) : null}

      <div className="space-y-3 sm:hidden">
        {userRows.map((user) => {
          const state = user.deletedAt
            ? { label: copy.deleted, className: "bg-paper-deep text-ink-muted" }
            : user.bannedAt
              ? { label: copy.banned, className: "bg-brick text-paper" }
              : user.role === "admin"
                ? { label: copy.admin, className: "bg-brick text-paper" }
                : { label: copy.normalShort, className: "bg-moss text-paper" };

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
                {copy.submissions} {itemCountMap.get(user.id) ?? 0} ·{" "}
                {copy.comments} {commentCountMap.get(user.id) ?? 0} ·{" "}
                {copy.registered} {formatDate(user.createdAt, locale)}
              </p>
              {user.bannedReason ? (
                <p className="mt-1 text-xs text-ink-muted">
                  {copy.bannedReason}
                  {user.bannedReason}
                </p>
              ) : null}
              <UserBanActions user={user} copy={copy} />
            </article>
          );
        })}
        {userRows.length === 0 ? (
          <p className="border-2 border-dashed border-ink bg-card/60 p-6 text-center text-sm text-ink-muted">
            {copy.empty}
          </p>
        ) : null}
      </div>

      <div className="hidden overflow-x-auto border-[2.5px] border-ink bg-card shadow-hard-sm sm:block">
        <table className="table-ink min-w-[720px]">
          <thead>
            <tr>
              <th>{copy.username}</th>
              <th>{copy.roleStatus}</th>
              <th>{copy.stats}</th>
              <th>{copy.registeredAt}</th>
              <th>{copy.actions}</th>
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
                    ? copy.admin
                    : user.deletedAt
                      ? copy.deleted
                      : user.bannedAt
                        ? copy.banned
                        : copy.normal}
                </td>
                <td className="font-mono text-ink-muted">
                  {itemCountMap.get(user.id) ?? 0} /{" "}
                  {commentCountMap.get(user.id) ?? 0}
                </td>
                <td className="font-mono text-ink-muted">
                  {formatDate(user.createdAt, locale)}
                </td>
                <td>
                  <UserBanActions user={user} copy={copy} horizontal />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {userRows.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-ink-muted">
            {copy.empty}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function UserBanActions({
  user,
  copy,
  horizontal = false,
}: {
  user: {
    id: string;
    username: string;
    role: string;
    bannedAt: Date | null;
    deletedAt: Date | null;
  };
  copy: Copy;
  horizontal?: boolean;
}) {
  if (user.role === "admin" || user.deletedAt) {
    return <span className="text-[10px] text-ink-muted">{copy.noActions}</span>;
  }

  return (
    <div className={horizontal ? "flex flex-wrap gap-2" : "mt-3"}>
      {user.bannedAt ? (
        <form action={banUserAction.bind(null, user.id)}>
          <input type="hidden" name="action" value="unban" />
          <button type="submit" className="btn btn-ghost">
            {copy.unban}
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
            placeholder={copy.reasonPlaceholder}
            aria-label={format(copy.reasonAria, { name: user.username })}
            className="field min-h-11 w-full text-xs sm:w-44"
          />
          <button type="submit" className="btn btn-danger">
            {copy.ban}
          </button>
        </form>
      )}
    </div>
  );
}
