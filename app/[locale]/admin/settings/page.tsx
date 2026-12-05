import { changePasswordAction } from "@/lib/admin-actions";
import { getSessionUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    eyebrow: "ACCOUNT / 账号",
    title: "账号与密码",
    intro:
      "当前管理员：{name}。修改密码后，已登录的其他设备不会自动退出。",
    unknown: "未知",
    ok: "密码已更新，下次登录请使用新密码。",
    stamp: "CHANGE PASSWORD",
    updateTitle: "更新登录密码",
    current: "当前密码",
    newPassword: "新密码（12–72 位，建议 20 位以上）",
    confirm: "再次输入新密码",
    submit: "更新密码",
  },
  "zh-tw": {
    eyebrow: "ACCOUNT / 帳號",
    title: "帳號與密碼",
    intro:
      "目前管理員：{name}。修改密碼後，已登入的其他裝置不會自動登出。",
    unknown: "未知",
    ok: "密碼已更新，下次登入請使用新密碼。",
    stamp: "CHANGE PASSWORD",
    updateTitle: "更新登入密碼",
    current: "目前密碼",
    newPassword: "新密碼（12–72 位，建議 20 位以上）",
    confirm: "再次輸入新密碼",
    submit: "更新密碼",
  },
  en: {
    eyebrow: "ACCOUNT",
    title: "Account and password",
    intro:
      "Current admin: {name}. Changing the password does not sign out other signed-in devices automatically.",
    unknown: "Unknown",
    ok: "Password updated. Use the new password the next time you log in.",
    stamp: "CHANGE PASSWORD",
    updateTitle: "Update login password",
    current: "Current password",
    newPassword: "New password (12–72 characters, 20+ recommended)",
    confirm: "Re-enter new password",
    submit: "Update password",
  },
} as const;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const [search, user, locale] = await Promise.all([
    searchParams,
    getSessionUser(),
    getLocale(),
  ]);
  const copy = COPY[locale];

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-brick">{copy.eyebrow}</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {format(copy.intro, { name: user?.username ?? copy.unknown })}
        </p>
      </div>

      {search.ok ? (
        <p role="status" className="notice notice-success">
          {copy.ok}
        </p>
      ) : null}

      {search.error ? (
        <p role="alert" className="notice notice-danger">
          {search.error}
        </p>
      ) : null}

      <form
        action={changePasswordAction}
        className="max-w-xl space-y-5 border-[2.5px] border-ink bg-card p-4 shadow-hard-sm sm:p-6"
      >
        <div className="border-b-2 border-ink pb-2">
          <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-muted">
            {copy.stamp}
          </span>
          <h3 className="mt-1 font-serif text-xl font-black text-ink">
            {copy.updateTitle}
          </h3>
        </div>

        <label className="block">
          <span className="field-label">{copy.current}</span>
          <input
            name="currentPassword"
            type="password"
            required
            autoComplete="current-password"
            className="field"
          />
        </label>

        <label className="block">
          <span className="field-label">{copy.newPassword}</span>
          <input
            name="newPassword"
            type="password"
            required
            minLength={12}
            maxLength={72}
            autoComplete="new-password"
            className="field"
          />
        </label>

        <label className="block">
          <span className="field-label">{copy.confirm}</span>
          <input
            name="confirmPassword"
            type="password"
            required
            minLength={12}
            maxLength={72}
            autoComplete="new-password"
            className="field"
          />
        </label>

        <button type="submit" className="btn btn-primary">
          {copy.submit}
        </button>
      </form>
    </div>
  );
}
