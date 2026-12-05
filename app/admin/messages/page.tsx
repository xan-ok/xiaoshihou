import { sendMessageAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const search = await searchParams;
  const sent = readParam(search.sent);
  const count = readParam(search.count);
  const to = readParam(search.to);
  const error = readParam(search.error);

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow text-brick">MESSAGES / 站内信</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">
          站内信
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          可以给单个用户发消息，也可以全站广播。用户会在个人中心看到未读数量。
        </p>
      </div>

      {sent === "single" ? (
        <p role="status" className="notice notice-success">
          已发送给 {to ?? "该用户"}。
        </p>
      ) : null}
      {sent === "broadcast" ? (
        <p role="status" className="notice notice-success">
          已全站广播，共发送给 {count ?? 0} 位未注销用户。
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="notice notice-danger">
          发送失败：{error}
        </p>
      ) : null}

      <form
        action={sendMessageAction}
        className="space-y-4 border-[2.5px] border-ink bg-card p-5 shadow-hard-sm sm:p-7"
      >
        <fieldset>
          <legend className="field-label">发送方式</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            <label className="inline-flex min-h-11 items-center gap-2 border-2 border-ink bg-paper px-3 text-sm font-bold text-ink">
              <input
                type="radio"
                name="mode"
                value="single"
                defaultChecked
                className="h-4 w-4 accent-[var(--color-brick)]"
              />
              单个用户
            </label>
            <label className="inline-flex min-h-11 items-center gap-2 border-2 border-ink bg-paper px-3 text-sm font-bold text-ink">
              <input
                type="radio"
                name="mode"
                value="broadcast"
                className="h-4 w-4 accent-[var(--color-brick)]"
              />
              全站广播
            </label>
          </div>
        </fieldset>

        <label className="block">
          <span className="field-label">
            接收人用户名（全站广播时无需填写）
          </span>
          <input
            name="username"
            maxLength={32}
            placeholder="例如 xiaoshihou"
            className="field"
          />
        </label>

        <label className="block">
          <span className="field-label">标题（1–120 字）</span>
          <input
            name="title"
            required
            maxLength={120}
            placeholder="例如：小时候的社区规则更新"
            className="field"
          />
        </label>

        <label className="block">
          <span className="field-label">正文（1–2000 字）</span>
          <textarea
            name="content"
            required
            rows={7}
            maxLength={2000}
            placeholder="写给用户的消息内容。"
            className="field leading-7"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/30 pt-4">
          <p className="max-w-md text-xs leading-5 text-ink-muted">
            广播会为每位未注销、未封禁用户各生成一条站内信，发出后不可撤回。
          </p>
          <button type="submit" className="btn btn-primary">
            发送站内信
          </button>
        </div>
      </form>
    </div>
  );
}
