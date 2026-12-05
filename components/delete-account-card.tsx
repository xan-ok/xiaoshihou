import { deleteAccountAction } from "@/app/me/actions";

export function DeleteAccountCard() {
  return (
    <section
      aria-labelledby="delete-account-title"
      className="border-[2.5px] border-brick bg-card p-5 shadow-hard-sm sm:p-6"
    >
      <span className="stamp text-brick">DANGER ZONE / 危险操作</span>
      <h2
        id="delete-account-title"
        className="mt-2 font-serif text-2xl font-black text-ink"
      >
        注销账号
      </h2>
      <p className="mt-2 text-sm leading-6 text-ink-muted">
        注销后账号无法登录，个人资料与头像会被清除。你发布的条目、帖子、评论与补充会保留，但作者统一显示为「已注销用户」。管理员账号不可自助注销。
      </p>

      <details className="mt-4 border-2 border-brick/60 bg-paper/60">
        <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-bold text-brick marker:text-brick">
          我已了解，继续注销
        </summary>
        <form
          action={deleteAccountAction}
          className="space-y-3 border-t-2 border-brick/40 p-3"
        >
          <ul className="list-disc space-y-1 pl-5 text-xs leading-6 text-ink-muted">
            <li>注销不可撤销，也无法再用原用户名登录。</li>
            <li>公开内容保留，但作者会显示为「已注销用户」。</li>
            <li>头像文件会删除，简介、生日、邮箱等资料会清空。</li>
          </ul>

          <label className="flex items-start gap-3 border-2 border-ink bg-card p-3">
            <input
              type="checkbox"
              name="confirmCheck"
              value="yes"
              required
              className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#b02a1c]"
            />
            <span className="cursor-pointer text-xs leading-6 text-ink-muted">
              我已阅读并了解以上后果，确认注销账号。
            </span>
          </label>

          <label className="block">
            <span className="field-label">请输入「注销账号」确认</span>
            <input
              name="confirmPhrase"
              required
              autoComplete="off"
              placeholder="注销账号"
              className="field"
            />
          </label>

          <button type="submit" className="btn btn-danger">
            永久注销账号
          </button>
        </form>
      </details>
    </section>
  );
}
