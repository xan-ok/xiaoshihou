import { deleteAccountAction } from "@/lib/me-actions";
import { getLocale } from "@/lib/i18n/server";

const COPY = {
  "zh-cn": {
    stamp: "DANGER ZONE / 危险操作",
    title: "注销账号",
    intro:
      "注销后账号无法登录，个人资料与头像会被清除。你发布的条目、帖子、评论与补充会保留，但作者统一显示为「已注销用户」。管理员账号不可自助注销。",
    summary: "我已了解，继续注销",
    bullets: [
      "注销不可撤销，也无法再用原用户名登录。",
      "公开内容保留，但作者会显示为「已注销用户」。",
      "头像文件会删除，简介、生日、邮箱等资料会清空。",
    ],
    check: "我已阅读并了解以上后果，确认注销账号。",
    phraseLabel: "请输入「注销账号」确认",
    phrasePlaceholder: "注销账号",
    submit: "永久注销账号",
  },
  "zh-tw": {
    stamp: "DANGER ZONE / 危險操作",
    title: "註銷帳號",
    intro:
      "註銷後帳號無法登入，個人資料與頭像會被清除。你發佈的條目、貼文、留言與補充會保留，但作者一律顯示為「已註銷使用者」。管理員帳號不可自助註銷。",
    summary: "我已了解，繼續註銷",
    bullets: [
      "註銷不可撤銷，也無法再用原使用者名稱登入。",
      "公開內容保留，但作者會顯示為「已註銷使用者」。",
      "頭像檔案會刪除，簡介、生日、信箱等資料會清空。",
    ],
    check: "我已閱讀並了解以上後果，確認註銷帳號。",
    phraseLabel: "請輸入「註銷帳號」確認",
    phrasePlaceholder: "註銷帳號",
    submit: "永久註銷帳號",
  },
  en: {
    stamp: "DANGER ZONE",
    title: "Delete account",
    intro:
      "After deletion you can no longer log in, and your profile and avatar are erased. Your entries, posts, comments, and supplements stay, but the author is shown as “Deleted user”. Admin accounts cannot delete themselves.",
    summary: "I understand. Continue",
    bullets: [
      "Deletion is permanent and you cannot log in with the same username again.",
      "Public content stays, but the author is shown as “Deleted user”.",
      "Your avatar file is removed, and your bio, birthday, and email are cleared.",
    ],
    check: "I have read and understood the above, and confirm deleting my account.",
    phraseLabel: "Type “delete account” to confirm",
    phrasePlaceholder: "delete account",
    submit: "Permanently delete account",
  },
} as const;

export async function DeleteAccountCard() {
  const locale = await getLocale();
  const copy = COPY[locale];

  return (
    <section
      aria-labelledby="delete-account-title"
      className="border-[2.5px] border-brick bg-card p-5 shadow-hard-sm sm:p-6"
    >
      <span className="stamp text-brick">{copy.stamp}</span>
      <h2
        id="delete-account-title"
        className="mt-2 font-serif text-2xl font-black text-ink"
      >
        {copy.title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-ink-muted">{copy.intro}</p>

      <details className="mt-4 border-2 border-brick/60 bg-paper/60">
        <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-bold text-brick marker:text-brick">
          {copy.summary}
        </summary>
        <form
          action={deleteAccountAction}
          className="space-y-3 border-t-2 border-brick/40 p-3"
        >
          <ul className="list-disc space-y-1 pl-5 text-xs leading-6 text-ink-muted">
            {copy.bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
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
              {copy.check}
            </span>
          </label>

          <label className="block">
            <span className="field-label">{copy.phraseLabel}</span>
            <input
              name="confirmPhrase"
              required
              autoComplete="off"
              placeholder={copy.phrasePlaceholder}
              className="field"
            />
          </label>

          <button type="submit" className="btn btn-danger">
            {copy.submit}
          </button>
        </form>
      </details>
    </section>
  );
}
