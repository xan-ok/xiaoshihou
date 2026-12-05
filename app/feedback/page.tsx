import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSessionUser } from "@/lib/auth/session";
import { FEEDBACK_TYPES } from "@/lib/feedback";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "用户反馈 · 小时候",
  description: "反馈功能异常、功能建议、内容问题或账号问题，帮助我们把小时候做得更好。",
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function FeedbackPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [search, user] = await Promise.all([searchParams, getSessionUser()]);
  const submitted = readParam(search.submitted);
  const error = readParam(search.error);

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
          <header className="border-[2.5px] border-ink bg-card p-5 shadow-hard sm:p-8">
            <span className="stamp text-brick">FEEDBACK / 用户反馈</span>
            <h1 className="mt-3 font-serif text-4xl font-black leading-[1.08] text-ink sm:text-5xl">
              告诉我们哪里不对
            </h1>
            <p className="mt-4 text-sm leading-7 text-ink-muted">
              功能异常、使用建议、内容问题或账号问题都可以写在这里。
              反馈会进入后台列表，由管理员逐条查看；公益项目人力有限，不承诺逐条回复。
            </p>
          </header>

          {submitted ? (
            <p role="status" className="notice notice-success mt-5">
             {submitted}。感谢你帮助这份档案变得更完整。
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
              <span className="field-label">反馈类型</span>
              <select name="type" required defaultValue="" className="field">
                <option value="" disabled>
                  请选择类型
                </option>
                {FEEDBACK_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="field-label">反馈内容（5–2000 字）</span>
              <textarea
                name="content"
                required
                rows={7}
                minLength={5}
                maxLength={2000}
                placeholder="请尽量写清页面、操作步骤和遇到的问题。"
                className="field leading-7"
              />
            </label>

            <label className="block">
              <span className="field-label">联系邮箱（可选）</span>
              <input
                type="email"
                name="contactEmail"
                maxLength={254}
                placeholder="如需回复，可留下邮箱"
                className="field"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/30 pt-4">
              <p className="max-w-sm text-xs leading-5 text-ink-muted">
                {user
                  ? `将以 ${user.username} 的身份提交；同一账号每小时最多 5 条。`
                  : "未登录也可提交；同一网络每小时最多 5 条。"}
                联系邮箱只用于回复本次反馈。
              </p>
              <button type="submit" className="btn btn-primary">
                提交反馈
              </button>
            </div>
          </form>

          <p className="mt-5 border-2 border-dashed border-ink/40 bg-card/60 p-4 text-xs leading-6 text-ink-muted">
            涉及侵权内容请走{" "}
            <Link
              href="/takedown"
              className="font-bold text-brick underline decoration-2 underline-offset-4"
            >
              侵权投诉
            </Link>
            ；涉及违规内容也可以在对应页面直接举报。
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
