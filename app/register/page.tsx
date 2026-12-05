import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  AuthCard,
  AuthCheck,
  AuthField,
  AuthFooterLink,
  AuthSubmit,
} from "@/components/auth-card";
import { LEGAL_VERSION } from "@/lib/legal";
import { getSessionUser } from "@/lib/auth/session";

type RegisterPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const metadata = { title: "注册 · 小时候" };

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const user = await getSessionUser();
  if (user) redirect("/");

  const search = await searchParams;
  const error = readParam(search.error);
  const nextParam = readParam(search.next);
  const next =
    nextParam?.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/";

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="relative overflow-hidden px-4 py-12 sm:px-6 sm:py-16">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 top-6 select-none font-serif text-[9rem] font-black leading-none text-ink/[0.04] sm:text-[13rem]"
          >
            注册
          </span>
          <div className="relative">
            <AuthCard
              title="注册"
              description="创建一个用户名即可参与投稿和补充。邮箱暂不采集，留作后续版本。注册前请阅读并同意站内协议。"
              error={error}
              footer={
                <>
                  已经有账号？{" "}
                  <AuthFooterLink href="/login">直接登录</AuthFooterLink>
                </>
              }
            >
              <form
                action="/api/v1/auth/register"
                method="post"
                className="space-y-4"
              >
                <input type="hidden" name="next" value={next} />
                <AuthField
                  label="用户名"
                  name="username"
                  autoComplete="username"
                  hint="3–20 位中文、字母、数字或下划线，登录时区分大小写不敏感。"
                />
                <AuthField
                  label="密码"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  hint="至少 8 位，最多 72 位。"
                />
                <AuthField
                  label="确认密码"
                  name="confirm"
                  type="password"
                  autoComplete="new-password"
                />

                <div className="space-y-2.5">
                  <AuthCheck id="agreeTerms" name="agreeTerms">
                    我已阅读并同意{" "}
                    <a
                      href="/terms"
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-brick underline decoration-2 underline-offset-4"
                    >
                      《用户协议》
                    </a>{" "}
                    与{" "}
                    <a
                      href="/privacy"
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-brick underline decoration-2 underline-offset-4"
                    >
                      《隐私政策》
                    </a>
                    ，同意本站按协议处理我主动提交的内容与资料。
                  </AuthCheck>
                  <AuthCheck id="ageConfirmed" name="ageConfirmed">
                    我确认已满 14 周岁；未满 18 周岁时，已在监护人同意和指导下使用本站。
                  </AuthCheck>
                </div>

                <p className="font-mono text-[10px] leading-5 tracking-[0.08em] text-ink-muted">
                  同意记录版本：{LEGAL_VERSION} · 提交注册时记录同意时间
                </p>

                <AuthSubmit>注册并登录</AuthSubmit>
              </form>
            </AuthCard>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
