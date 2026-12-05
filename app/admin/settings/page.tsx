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
        <h2 className="font-serif text-2xl text-ink">账号与密码</h2>
        <p className="mt-1 text-sm text-ink-muted">
          当前管理员：{user?.username ?? "未知"}。修改密码后，已登录的其他设备不会自动退出。
        </p>
      </div>

      {search.ok ? (
        <p
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          密码已更新，下次登录请使用新密码。
        </p>
      ) : null}

      {search.error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {search.error}
        </p>
      ) : null}

      <form
        action={changePasswordAction}
        className="max-w-xl space-y-5 rounded-xl border border-line bg-card p-4 sm:p-5"
      >
        <label className="block text-sm text-ink">
          <span className="mb-1 block text-ink-muted">当前密码</span>
          <input
            name="currentPassword"
            type="password"
            required
            autoComplete="current-password"
            className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
          />
        </label>

        <label className="block text-sm text-ink">
          <span className="mb-1 block text-ink-muted">
            新密码（12–72 位，建议 20 位以上）
          </span>
          <input
            name="newPassword"
            type="password"
            required
            minLength={12}
            maxLength={72}
            autoComplete="new-password"
            className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
          />
        </label>

        <label className="block text-sm text-ink">
          <span className="mb-1 block text-ink-muted">再次输入新密码</span>
          <input
            name="confirmPassword"
            type="password"
            required
            minLength={12}
            maxLength={72}
            autoComplete="new-password"
            className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink focus:border-brick"
          />
        </label>

        <button
          type="submit"
          className="inline-flex min-h-11 items-center rounded-lg bg-brick px-5 text-sm text-white transition-colors hover:bg-brick/90"
        >
          更新密码
        </button>
      </form>
    </div>
  );
}
