import { sendMessageAction } from "@/lib/admin-actions";
import { getLocale } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    eyebrow: "MESSAGES / 站内信",
    title: "站内信",
    intro: "可以给单个用户发消息，也可以全站广播。用户会在个人中心看到未读数量。",
    sentTo: "已发送给 {name}。",
    thatUser: "该用户",
    sentBroadcast: "已全站广播，共发送给 {count} 位未注销用户。",
    errorPrefix: "发送失败：",
    mode: "发送方式",
    single: "单个用户",
    broadcast: "全站广播",
    usernameLabel: "接收人用户名（全站广播时无需填写）",
    usernamePlaceholder: "例如 xiaoshihou",
    titleLabel: "标题（1–120 字）",
    titlePlaceholder: "例如：小时候的社区规则更新",
    contentLabel: "正文（1–2000 字）",
    contentPlaceholder: "写给用户的消息内容。",
    note: "广播会为每位未注销、未封禁用户各生成一条站内信，发出后不可撤回。",
    submit: "发送站内信",
  },
  "zh-tw": {
    eyebrow: "MESSAGES / 站內信",
    title: "站內信",
    intro: "可以給單一使用者傳訊息，也可以全站廣播。使用者會在個人中心看到未讀數量。",
    sentTo: "已傳送給 {name}。",
    thatUser: "該使用者",
    sentBroadcast: "已全站廣播，共傳送給 {count} 位未註銷使用者。",
    errorPrefix: "傳送失敗：",
    mode: "傳送方式",
    single: "單一使用者",
    broadcast: "全站廣播",
    usernameLabel: "收件人使用者名稱（全站廣播時無需填寫）",
    usernamePlaceholder: "例如 xiaoshihou",
    titleLabel: "標題（1–120 字）",
    titlePlaceholder: "例如：小時候的社群規則更新",
    contentLabel: "正文（1–2000 字）",
    contentPlaceholder: "寫給使用者的訊息內容。",
    note: "廣播會為每位未註銷、未封禁使用者各產生一封站內信，送出後無法撤回。",
    submit: "傳送站內信",
  },
  en: {
    eyebrow: "MESSAGES",
    title: "Direct messages",
    intro:
      "Send a message to one user or broadcast to the whole site. Users see unread counts in their profile.",
    sentTo: "Sent to {name}.",
    thatUser: "that user",
    sentBroadcast: "Broadcast sent to {count} active users.",
    errorPrefix: "Send failed: ",
    mode: "Delivery mode",
    single: "Single user",
    broadcast: "Site-wide broadcast",
    usernameLabel: "Recipient username (not needed for a broadcast)",
    usernamePlaceholder: "e.g. xiaoshihou",
    titleLabel: "Title (1–120 characters)",
    titlePlaceholder: "e.g. Childhood community rules update",
    contentLabel: "Body (1–2000 characters)",
    contentPlaceholder: "The message to send to users.",
    note: "A broadcast creates one message for each active, non-banned user and cannot be recalled after sending.",
    submit: "Send message",
  },
} as const;

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [search, locale] = await Promise.all([searchParams, getLocale()]);
  const copy = COPY[locale];
  const sent = readParam(search.sent);
  const count = readParam(search.count);
  const to = readParam(search.to);
  const error = readParam(search.error);

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow text-brick">{copy.eyebrow}</p>
        <h2 className="mt-2 font-serif text-3xl font-black text-ink">
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{copy.intro}</p>
      </div>

      {sent === "single" ? (
        <p role="status" className="notice notice-success">
          {format(copy.sentTo, { name: to ?? copy.thatUser })}
        </p>
      ) : null}
      {sent === "broadcast" ? (
        <p role="status" className="notice notice-success">
          {format(copy.sentBroadcast, { count: count ?? 0 })}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="notice notice-danger">
          {copy.errorPrefix}
          {error}
        </p>
      ) : null}

      <form
        action={sendMessageAction}
        className="space-y-4 border-[2.5px] border-ink bg-card p-5 shadow-hard-sm sm:p-7"
      >
        <fieldset>
          <legend className="field-label">{copy.mode}</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            <label className="inline-flex min-h-11 items-center gap-2 border-2 border-ink bg-paper px-3 text-sm font-bold text-ink">
              <input
                type="radio"
                name="mode"
                value="single"
                defaultChecked
                className="h-4 w-4 accent-[var(--color-brick)]"
              />
              {copy.single}
            </label>
            <label className="inline-flex min-h-11 items-center gap-2 border-2 border-ink bg-paper px-3 text-sm font-bold text-ink">
              <input
                type="radio"
                name="mode"
                value="broadcast"
                className="h-4 w-4 accent-[var(--color-brick)]"
              />
              {copy.broadcast}
            </label>
          </div>
        </fieldset>

        <label className="block">
          <span className="field-label">{copy.usernameLabel}</span>
          <input
            name="username"
            maxLength={32}
            placeholder={copy.usernamePlaceholder}
            className="field"
          />
        </label>

        <label className="block">
          <span className="field-label">{copy.titleLabel}</span>
          <input
            name="title"
            required
            maxLength={120}
            placeholder={copy.titlePlaceholder}
            className="field"
          />
        </label>

        <label className="block">
          <span className="field-label">{copy.contentLabel}</span>
          <textarea
            name="content"
            required
            rows={7}
            maxLength={2000}
            placeholder={copy.contentPlaceholder}
            className="field leading-7"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/30 pt-4">
          <p className="max-w-md text-xs leading-5 text-ink-muted">
            {copy.note}
          </p>
          <button type="submit" className="btn btn-primary">
            {copy.submit}
          </button>
        </div>
      </form>
    </div>
  );
}
