import { changePasswordAction } from "@/app/admin/actions";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const search = await searchParams;
  const user = await getSessionUser();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-brick">ACCOUNT / 账号</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">
          账号与密码
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          当前管理员：{user?.username ?? "未知"}。修改密码后，已登录的其他设备不会自动退出。
        </p>
      </div>

      {search.ok ? (
        <p role="status" className="notice notice-success">
          密码已更新，下次登录请使用新密码。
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
            CHANGE PASSWORD
          </span>
          <h3 className="mt-1 font-serif text-xl font-black text-ink">
            更新登录密码
          </h3>
        </div>

        <label className="block">
          <span className="field-label">当前密码</span>
          <input
            name="currentPassword"
            type="password"
            required
            autoComplete="current-password"
            className="field"
          />
        </label>

        <label className="block">
          <span className="field-label">
            新密码（12–72 位，建议 20 位以上）
          </span>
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
          <span className="field-label">再次输入新密码</span>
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
          更新密码
        </button>
      </form>
    </div>
  );
}
