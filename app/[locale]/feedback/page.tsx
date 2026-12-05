import type { Metadata } from "next";
import { LocaleLink } from "@/components/locale-link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSessionUser } from "@/lib/auth/session";
import { FEEDBACK_TYPES } from "@/lib/feedback";
import { getLocale } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

const COPY = {
  "zh-cn": {
    metaTitle: "用户反馈 · 小时候",
    metaDescription:
      "反馈功能异常、功能建议、内容问题或账号问题，帮助我们把小时候做得更好。",
    stamp: "FEEDBACK / 用户反馈",
    title: "告诉我们哪里不对",
    intro:
      "功能异常、使用建议、内容问题或账号问题都可以写在这里。反馈会进入后台列表，由管理员逐条查看；公益项目人力有限，不承诺逐条回复。",
    submitted: "反馈已提交。感谢你帮助这份档案变得更完整。",
    type: "反馈类型",
    chooseType: "请选择类型",
    content: "反馈内容（5–2000 字）",
    contentPlaceholder: "请尽量写清页面、操作步骤和遇到的问题。",
    email: "联系邮箱（可选）",
    emailPlaceholder: "如需回复，可留下邮箱",
    asUser: "将以 {name} 的身份提交；同一账号每小时最多 5 条。",
    asGuest: "未登录也可提交；同一网络每小时最多 5 条。",
    emailNote: "联系邮箱只用于回复本次反馈。",
    submit: "提交反馈",
    takedownPrefix: "涉及侵权内容请走 ",
    takedown: "侵权投诉",
    takedownSuffix: "；涉及违规内容也可以在对应页面直接举报。",
  },
  "zh-tw": {
    metaTitle: "使用者回饋 · 小時候",
    metaDescription:
      "回饋功能異常、功能建議、內容問題或帳號問題，幫助我們把小時候做得更好。",
    stamp: "FEEDBACK / 使用者回饋",
    title: "告訴我們哪裡不對",
    intro:
      "功能異常、使用建議、內容問題或帳號問題都可以寫在這裡。回饋會進入後台列表，由管理員逐條查看；公益專案人力有限，不承諾逐條回覆。",
    submitted: "回饋已送出。感謝你幫助這份檔案變得更完整。",
    type: "回饋類型",
    chooseType: "請選擇類型",
    content: "回饋內容（5–2000 字）",
    contentPlaceholder: "請盡量寫清頁面、操作步驟和遇到的問題。",
    email: "聯絡信箱（可選）",
    emailPlaceholder: "如需回覆，可留下信箱",
    asUser: "將以 {name} 的身分送出；同一帳號每小時最多 5 條。",
    asGuest: "未登入也可送出；同一網路每小時最多 5 條。",
    emailNote: "聯絡信箱只用於回覆本次回饋。",
    submit: "送出回饋",
    takedownPrefix: "涉及侵權內容請走 ",
    takedown: "侵權投訴",
    takedownSuffix: "；涉及違規內容也可以在對應頁面直接檢舉。",
  },
  en: {
    metaTitle: "Feedback · Childhood",
    metaDescription:
      "Report bugs, suggest features, or flag content and account issues to help us improve Childhood.",
    stamp: "FEEDBACK",
    title: "Tell us what is wrong",
    intro:
      "Bugs, suggestions, content issues, and account problems all go here. Feedback enters the admin queue and is reviewed one by one; as a volunteer public-benefit project, we cannot promise an individual reply.",
    submitted:
      "Feedback submitted. Thank you for helping make this archive more complete.",
    type: "Feedback type",
    chooseType: "Choose a type",
    content: "Feedback (5–2000 characters)",
    contentPlaceholder:
      "Please describe the page, steps, and what went wrong.",
    email: "Contact email (optional)",
    emailPlaceholder: "Leave an email if you want a reply",
    asUser: "Submitting as {name}; up to 5 per hour per account.",
    asGuest: "You can submit without logging in; up to 5 per hour per network.",
    emailNote: "Your email is only used to reply to this feedback.",
    submit: "Submit feedback",
    takedownPrefix: "For copyright issues, use ",
    takedown: "Copyright Takedown",
    takedownSuffix:
      ". For policy violations, you can also report directly on the relevant page.",
  },
} as const;

function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: COPY[locale].metaTitle,
    description: COPY[locale].metaDescription,
  };
}

export default async function FeedbackPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [search, user, locale] = await Promise.all([
    searchParams,
    getSessionUser(),
    getLocale(),
  ]);
  const copy = COPY[locale];
  const submitted = readParam(search.submitted);
  const error = readParam(search.error);

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
          <header className="border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-8">
            <span className="stamp text-brick">{copy.stamp}</span>
            <h1 className="mt-3 font-serif text-4xl font-black leading-[1.08] text-ink sm:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-4 text-sm leading-7 text-ink-muted">
              {copy.intro}
            </p>
          </header>

          {submitted ? (
            <p role="status" className="notice notice-success mt-5">
              {copy.submitted}
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="notice notice-danger mt-5">
              {error}
            </p>
          ) : null}

          <form
            action="/api/v1/feedback"
            method="post"
            className="mt-6 space-y-4 border-[2.5px] border-ink bg-card p-5 shadow-hard-sm sm:p-7"
          >
            <label className="block">
              <span className="field-label">{copy.type}</span>
              <select name="type" required defaultValue="" className="field">
                <option value="" disabled>
                  {copy.chooseType}
                </option>
                {FEEDBACK_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label[locale]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="field-label">{copy.content}</span>
              <textarea
                name="content"
                required
                rows={7}
                minLength={5}
                maxLength={2000}
                placeholder={copy.contentPlaceholder}
                className="field leading-7"
              />
            </label>

            <label className="block">
              <span className="field-label">{copy.email}</span>
              <input
                type="email"
                name="contactEmail"
                maxLength={254}
                placeholder={copy.emailPlaceholder}
                className="field"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/30 pt-4">
              <p className="max-w-sm text-xs leading-5 text-ink-muted">
                {user ? format(copy.asUser, { name: user.username }) : copy.asGuest}{" "}
                {copy.emailNote}
              </p>
              <button type="submit" className="btn btn-primary">
                {copy.submit}
              </button>
            </div>
          </form>

          <p className="mt-5 border-2 border-dashed border-ink/40 bg-card/60 p-4 text-xs leading-6 text-ink-muted">
            {copy.takedownPrefix}
            <LocaleLink
              href="/takedown"
              className="font-bold text-brick underline decoration-2 underline-offset-4"
            >
              {copy.takedown}
            </LocaleLink>
            {copy.takedownSuffix}
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
